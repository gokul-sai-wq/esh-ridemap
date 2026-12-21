import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppNotification,
  BusRecord,
  INITIAL_BUSES,
  INITIAL_NOTIFICATIONS,
} from '../data/buses';
import {
  parseBusSnapshot,
  RIDEMAP_WS_URL,
  sortBuses,
} from '../services/ridemapLive';

export type TabName = 'map' | 'routes' | 'boards' | 'alerts' | 'profile';
export type MapFilter = 'pinned' | 'moving' | 'parked' | 'all';

interface RideMapContextValue {
  activeTab: TabName;
  setActiveTab: (tab: TabName) => void;
  buses: BusRecord[];
  selectedBusId: string;
  pinnedBusId: string;
  selectBus: (id: string, switchToMap?: boolean) => void;
  pinBus: (id: string) => void;
  myStop: string;
  setMyStop: (stop: string) => void;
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
  toastMessage: string | null;
  showToast: (msg: string) => void;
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
  const [pinnedBusId, setPinnedBusId] = useState<string>('bus-33');
  const [selectedBusId, setSelectedBusId] = useState<string>('bus-33');
  const [myStop, setMyStopState] = useState<string>('Nellithope');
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
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
        ws.onmessage = (event) => {
          try {
            const parsed = JSON.parse(String(event.data));
            const nextMap = parseBusSnapshot(parsed, liveMapRef.current);
            liveMapRef.current = nextMap;
            const list = sortBuses(nextMap);
            if (list.length === 0) return;

            setBuses(list);

            if (!hasLiveInitRef.current) {
              hasLiveInitRef.current = true;
              const preferred =
                list.find((b) => b.number === '33') ||
                list.find((b) => b.status === 'moving') ||
                list[0];
              if (preferred) {
                setPinnedBusId(preferred.id);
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
    setPinnedBusId(id);
    setSelectedBusId(id);
    const target = buses.find((b) => b.id === id);
    if (target) {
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
    setStopAlertArmed((prev) => {
      const next = !prev;
      const pinned = buses.find((b) => b.id === pinnedBusId);
      if (next && pinned) {
        setNotifications((nPrev) => [
          {
            id: `n-${Date.now()}`,
            title: `Stop alert armed for ${myStop}`,
            body: `You will be notified 5 mins before ${pinned.label} arrives at ${myStop}`,
            timeAgo: 'Just now',
            group: 'TODAY',
            category: 'my_bus',
            unread: true,
            pillText: `ETA ${pinned.etaClock} • ${pinned.distanceKm} km away`,
            iconType: 'bell_check',
            busId: pinned.id,
          },
          ...nPrev,
        ]);
        showToast(`Alert set: 5 mins before ${myStop}`);
      } else {
        showToast(`Stop alert turned off for ${myStop}`);
      }
      return next;
    });
  };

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
        toastMessage,
        showToast,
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
