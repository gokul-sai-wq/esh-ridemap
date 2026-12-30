import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppNotification,
  BusRecord,
  INITIAL_BUSES,
  INITIAL_NOTIFICATIONS,
  LatLng,
  MVIT_CAMPUS_COORD,
} from '../data/buses';
import {
  parseBusSnapshot,
  RIDEMAP_WS_URL,
  sortBuses,
} from '../services/ridemapLive';
import {
  playArrivalChime,
  requestPushPermission,
  sendArrivalPushNotification,
} from '../services/alertSound';
import { getThemeColors, ThemeColors } from '../theme/colors';

const THEME_STORAGE_KEY = 'ridemap_theme_mode';
const PINNED_BUS_STORAGE_KEY = 'ridemap_pinned_bus';

export type TabName = 'map' | 'routes' | 'boards' | 'alerts' | 'profile';
export type MapFilter = 'pinned' | 'moving' | 'parked' | 'all';
export type CommuteDirection = 'to_college' | 'from_college';
export type DirectionSource = 'gps' | 'bus_heading' | 'manual';

function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bearingDeg(from: LatLng, to: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLon = toRad(to.longitude - from.longitude);
  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function isHeadingTowardCampus(bus: BusRecord): boolean {
  const toCampus = bearingDeg(bus.coordinate, MVIT_CAMPUS_COORD);
  const diff = Math.abs(((bus.heading - toCampus + 540) % 360) - 180);
  return diff <= 95;
}

interface RideMapContextValue {
  activeTab: TabName;
  setActiveTab: (tab: TabName) => void;
  buses: BusRecord[];
  selectedBusId: string;
  pinnedBusId: string | null;
  selectBus: (id: string, switchToMap?: boolean) => void;
  pinBus: (id: string) => void;
  myStop: string;
  setMyStop: (stop: string) => void;
  commuteDirection: CommuteDirection;
  setCommuteDirection: (dir: CommuteDirection) => void;
  directionSource: DirectionSource;
  userLocation: LatLng | null;
  mapFilter: MapFilter;
  setMapFilter: (filter: MapFilter) => void;
  notifications: AppNotification[];
  unreadCount: number;
  markAllRead: () => void;
  markNotificationRead: (id: string) => void;
  stopAlertEnabled: boolean;
  setStopAlertEnabled: (val: boolean) => void;
  stopAlertArmed: boolean;
  toggleStopAlertArmed: () => void;
  boardNotificationsEnabled: boolean;
  setBoardNotificationsEnabled: (val: boolean) => void;
  contactsModalVisible: boolean;
  setContactsModalVisible: (val: boolean) => void;
  commuteModalVisible: boolean;
  setCommuteModalVisible: (val: boolean) => void;
  feedbackModalVisible: boolean;
  setFeedbackModalVisible: (val: boolean) => void;
  settingsVisible: boolean;
  setSettingsVisible: (val: boolean) => void;
  isDarkMode: boolean;
  setDarkMode: (val: boolean) => void;
  toggleDarkMode: () => void;
  theme: ThemeColors;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  wsConnected: boolean;
  lastSyncTime: string | null;
  counts: {
    all: number;
    moving: number;
    idle: number;
    parked: number;
    nodata: number;
  };
}

const RideMapContext = createContext<RideMapContextValue | undefined>(undefined);

export const RideMapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabName>('map');
  const [buses, setBuses] = useState<BusRecord[]>(INITIAL_BUSES);
  const [pinnedBusId, setPinnedBusId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string>('bus-33');
  const [myStop, setMyStopState] = useState<string>('Nellithope');
  const [commuteDirection, setCommuteDirectionState] = useState<CommuteDirection>('to_college');
  const [directionSource, setDirectionSource] = useState<DirectionSource>('bus_heading');
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const liveMapRef = useRef<Record<string, BusRecord>>({});
  const hasLiveInitRef = useRef(false);
  const [mapFilter, setMapFilter] = useState<MapFilter>('pinned');
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [stopAlertEnabled, setStopAlertEnabled] = useState<boolean>(true);
  const [stopAlertArmed, setStopAlertArmed] = useState<boolean>(false);
  const [boardNotificationsEnabled, setBoardNotificationsEnabled] = useState<boolean>(true);
  const [contactsModalVisible, setContactsModalVisible] = useState<boolean>(false);
  const [commuteModalVisible, setCommuteModalVisible] = useState<boolean>(false);
  const [feedbackModalVisible, setFeedbackModalVisible] = useState<boolean>(false);
  const [settingsVisible, setSettingsVisible] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const alertedCycleRef = useRef<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((val) => {
        if (val === 'dark') setIsDarkMode(true);
      })
      .catch(() => {});
    AsyncStorage.getItem(PINNED_BUS_STORAGE_KEY)
      .then((val) => {
        if (val) {
          setPinnedBusId(val);
          setSelectedBusId(val);
        }
      })
      .catch(() => {});
  }, []);

  const setDarkMode = (val: boolean) => {
    setIsDarkMode(val);
    AsyncStorage.setItem(THEME_STORAGE_KEY, val ? 'dark' : 'light').catch(() => {});
  };

  const toggleDarkMode = () => {
    setDarkMode(!isDarkMode);
  };

  const theme = useMemo(() => getThemeColors(isDarkMode), [isDarkMode]);

  // Watch device / browser GPS location to automatically pick Home -> MVIT vs MVIT -> Home
  useEffect(() => {
    const geo = typeof navigator !== 'undefined' ? navigator.geolocation : undefined;
    if (!geo) return;

    const handlePos = (pos: GeolocationPosition) => {
      const coords: LatLng = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setUserLocation(coords);
    };

    geo.getCurrentPosition(handlePos, () => {}, {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 30000,
    });
    const watchId = geo.watchPosition(handlePos, () => {}, {
      enableHighAccuracy: false,
      maximumAge: 30000,
    });

    return () => {
      if (watchId !== undefined) geo.clearWatch(watchId);
    };
  }, []);

  // Automatically choose direction from user's location first, else bus's live heading
  useEffect(() => {
    if (directionSource === 'manual') return;

    if (userLocation) {
      const dist = distanceKm(userLocation, MVIT_CAMPUS_COORD);
      setCommuteDirectionState(dist <= 0.8 ? 'from_college' : 'to_college');
      setDirectionSource('gps');
      return;
    }

    const active = buses.find((b) => b.id === selectedBusId);
    if (active && active.status === 'moving') {
      setCommuteDirectionState(isHeadingTowardCampus(active) ? 'to_college' : 'from_college');
      setDirectionSource('bus_heading');
    } else {
      setCommuteDirectionState(new Date().getHours() < 12 ? 'to_college' : 'from_college');
    }
  }, [userLocation, buses, selectedBusId, directionSource]);

  const setCommuteDirection = (dir: CommuteDirection) => {
    setDirectionSource('manual');
    setCommuteDirectionState(dir);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Live WebSocket stream from RideMap MVIT server (wss://map.ridemap365.in/bus/mvit)
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      try {
        ws = new WebSocket(RIDEMAP_WS_URL);
        ws.onopen = () => {
          if (!unmounted) setWsConnected(true);
        };
        ws.onmessage = (event) => {
          try {
            const parsed = JSON.parse(String(event.data));
            const nextMap = parseBusSnapshot(parsed, liveMapRef.current);
            liveMapRef.current = nextMap;
            const list = sortBuses(nextMap);
            if (list.length === 0) return;

            setBuses(list);
            setLastSyncTime(
              new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            );

            if (!hasLiveInitRef.current) {
              hasLiveInitRef.current = true;
              const preferred =
                (pinnedBusId ? list.find((b) => b.id === pinnedBusId) : undefined) ||
                list.find((b) => b.status === 'moving') ||
                list.find((b) => b.status === 'idle') ||
                list[0];
              if (preferred) {
                setSelectedBusId(preferred.id);
                setMyStopState(preferred.myStop);
              }
            }
          } catch {
            // ignore malformed frames
          }
        };
        ws.onclose = () => {
          if (!unmounted) {
            setWsConnected(false);
            reconnectTimer = setTimeout(connect, 3500);
          }
        };
        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        if (!unmounted) {
          reconnectTimer = setTimeout(connect, 4000);
        }
      }
    };

    connect();
    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  const selectBus = (id: string, switchToMap = false) => {
    setSelectedBusId(id);
    if (switchToMap) {
      setActiveTab('map');
    }
  };

  const pinBus = (id: string) => {
    if (pinnedBusId === id) {
      setPinnedBusId(null);
      AsyncStorage.removeItem(PINNED_BUS_STORAGE_KEY).catch(() => {});
      showToast('Bus unpinned');
      return;
    }
    setPinnedBusId(id);
    setSelectedBusId(id);
    AsyncStorage.setItem(PINNED_BUS_STORAGE_KEY, id).catch(() => {});
    const target = buses.find((b) => b.id === id);
    if (target) {
      setMyStopState(target.myStop);
      showToast(`${target.label} pinned to your commute`);
    }
  };

  const setMyStop = (stop: string) => {
    setMyStopState(stop);
    setBuses((prev) =>
      prev.map((b) =>
        b.id === pinnedBusId
          ? {
              ...b,
              myStop: stop,
            }
          : b
      )
    );
    showToast(`Preferred stop updated to ${stop}`);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const toggleStopAlertArmed = () => {
    const next = !stopAlertArmed;
    setStopAlertArmed(next);
    setStopAlertEnabled(next);

    const targetId = pinnedBusId || selectedBusId;
    const targetBus = buses.find((b) => b.id === targetId);
    const activeStop =
      targetBus && targetBus.id !== pinnedBusId ? targetBus.myStop : myStop;

    if (next) {
      alertedCycleRef.current = null;
      requestPushPermission().catch(() => {});
      playArrivalChime();

      if (targetBus) {
        setNotifications((nPrev) => [
          {
            id: `n-${Date.now()}`,
            title: `5-min Stop Alert ON (${activeStop})`,
            body: `You will get a push notification & chime when ${targetBus.label} is within 5 mins of ${activeStop}`,
            timeAgo: 'Just now',
            group: 'TODAY',
            category: 'my_bus',
            unread: true,
            pillText:
              targetBus.status === 'moving'
                ? `ETA ${targetBus.etaMins} mins • ${targetBus.distanceKm} km away`
                : targetBus.locationText,
            iconType: 'bell_check',
            busId: targetBus.id,
          },
          ...nPrev,
        ]);

        if (targetBus.status === 'moving' && targetBus.etaMins <= 5) {
          const cycleKey = `${targetBus.id}-${activeStop}`;
          alertedCycleRef.current = cycleKey;
          sendArrivalPushNotification(
            `${targetBus.label} arriving in ${targetBus.etaMins} mins!`,
            `Approaching ${activeStop} • ${targetBus.routeName}`
          );
          showToast(`🔔 ${targetBus.label} is ${targetBus.etaMins} mins from ${activeStop}!`);
        } else {
          showToast(`🔔 5-min push & sound alert ON for ${activeStop}`);
        }
      } else {
        showToast(`🔔 5-min push & sound alert ON for ${activeStop}`);
      }
    } else {
      alertedCycleRef.current = null;
      showToast(`Stop alert turned OFF for ${activeStop}`);
    }
  };

  // Monitor live WebSocket bus updates and trigger push + chime when ETA <= 5 mins
  useEffect(() => {
    if (!stopAlertArmed) return;
    const targetId = pinnedBusId || selectedBusId;
    const targetBus = buses.find((b) => b.id === targetId);
    if (!targetBus || targetBus.status !== 'moving') return;
    const activeStop = targetBus.id === pinnedBusId ? myStop : targetBus.myStop;

    const cycleKey = `${targetBus.id}-${activeStop}`;
    if (targetBus.etaMins <= 5 && alertedCycleRef.current !== cycleKey) {
      alertedCycleRef.current = cycleKey;
      const title = `${targetBus.label} arriving in ${targetBus.etaMins} mins!`;
      const body = `Approaching ${activeStop} • ${targetBus.routeName}`;

      sendArrivalPushNotification(title, body);
      setNotifications((nPrev) => [
        {
          id: `n-${Date.now()}`,
          title,
          body,
          timeAgo: 'Just now',
          group: 'TODAY',
          category: 'my_bus',
          unread: true,
          pillText: `ETA ${targetBus.etaClock} • ${targetBus.distanceKm} km away`,
          iconType: 'bell',
          busId: targetBus.id,
        },
        ...nPrev,
      ]);
      showToast(`🔔 ${title}`);
    } else if (targetBus.etaMins > 7 && alertedCycleRef.current === cycleKey) {
      // Reset if bus moved away so it can alert again on next approach
      alertedCycleRef.current = null;
    }
  }, [buses, stopAlertArmed, pinnedBusId, selectedBusId, myStop]);

  const counts = useMemo(() => {
    const moving = buses.filter((b) => b.status === 'moving').length;
    const idle = buses.filter((b) => b.status === 'idle').length;
    const parked = buses.filter((b) => b.status === 'parked').length;
    const nodata = buses.filter((b) => b.status === 'nodata').length;
    return {
      all: buses.length,
      moving,
      idle,
      parked,
      nodata,
    };
  }, [buses]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  return (
    <RideMapContext.Provider
      value={{
        activeTab,
        setActiveTab,
        buses,
        selectedBusId,
        pinnedBusId,
        selectBus,
        pinBus,
        myStop,
        setMyStop,
        commuteDirection,
        setCommuteDirection,
        directionSource,
        userLocation,
        mapFilter,
        setMapFilter,
        notifications,
        unreadCount,
        markAllRead,
        markNotificationRead,
        stopAlertEnabled,
        setStopAlertEnabled,
        stopAlertArmed,
        toggleStopAlertArmed,
        boardNotificationsEnabled,
        setBoardNotificationsEnabled,
        contactsModalVisible,
        setContactsModalVisible,
        commuteModalVisible,
        setCommuteModalVisible,
        feedbackModalVisible,
        setFeedbackModalVisible,
        settingsVisible,
        setSettingsVisible,
        isDarkMode,
        setDarkMode,
        toggleDarkMode,
        theme,
        toastMessage,
        showToast,
        wsConnected,
        lastSyncTime,
        counts,
      }}
    >
      {children}
    </RideMapContext.Provider>
  );
};

export const useRideMap = () => {
  const ctx = useContext(RideMapContext);
  if (!ctx) throw new Error('useRideMap must be used inside RideMapProvider');
  return ctx;
};
