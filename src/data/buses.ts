export type BusStatus = 'moving' | 'idle' | 'parked' | 'nodata';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface BusStop {
  name: string;
  time: string;
  state: 'passed' | 'current' | 'upcoming';
  isMyStop?: boolean;
  etaMins?: number;
  coord: LatLng;
}

export interface BusRecord {
  id: string;
  number: string; // e.g., "33"
  label: string; // e.g., "Bus 33"
  routeName: string; // e.g., "Kottakuppam Route"
  plate: string; // e.g., "PY 01 CC 6469"
  status: BusStatus;
  speedKmh: number;
  distanceKm: number;
  etaMins: number;
  etaClock: string;
  departedText: string;
  totalStops: number;
  stopsShort: string;
  myStop: string;
  driverName: string;
  driverPhone: string;
  heading: number;
  coordinate: LatLng;
  path: LatLng[];
  stops: BusStop[];
  locationText: string;
  busImage?: string;
  seatCount?: number;
  battery?: number;
  accOn?: boolean;
  isOverspeed?: boolean;
  compassDir?: string;
  lastUpdatedText?: string;
}

export interface OfficialBoardRow {
  code: string;
  origin: string;
  via: string;
}

export interface OfficialRouteBoard {
  id: string;
  title: string;
  titleColor: 'maroon' | 'navy';
  date: string;
  departureTime: string;
  rows: OfficialBoardRow[];
}

export type NotificationCategory = 'my_bus' | 'delays' | 'campus';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  group: 'TODAY' | 'EARLIER';
  category: NotificationCategory;
  unread: boolean;
  pillText?: string;
  iconType: 'bell' | 'delay' | 'bus' | 'announce' | 'bell_check' | 'board';
  busId?: string;
}

export interface InchargeContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  area: string;
}

// MVIT Campus (Manakula Vinayagar Institute of Technology, Kalitheerthalkuppam, Puducherry)
export const MVIT_CAMPUS_COORD: LatLng = {
  latitude: 11.9227,
  longitude: 79.6269,
};

export const BUS_33_PATH: LatLng[] = [
  { latitude: 11.9642, longitude: 79.8405 }, // Kottakuppam
  { latitude: 11.9465, longitude: 79.8268 }, // Pothys / ECR
  { latitude: 11.9382, longitude: 79.8112 }, // Odian Salai
  { latitude: 11.9336, longitude: 79.7964 }, // Nellithope
  { latitude: 11.9265, longitude: 79.7765 }, // Villianur Road
  { latitude: 11.9227, longitude: 79.6269 }, // MVIT Campus
];

export const STUDENT_PROFILE = {
  name: 'Eshvararagavan V',
  subtitle: 'CSE Student • 3rd Year',
  id: 'MVIT-CSE-2024',
  email: 'mvittemp@ridemap.in',
  destination: 'MVIT Campus (Villianur)',
  campus: 'MVIT Campus',
  version: 'RideMap MVIT v2.4.1 • Powered by MVIT Student Council',
};

export const INCHARGE_CONTACTS: InchargeContact[] = [
  {
    id: 'c1',
    name: 'Dr. S. Karthikeyan',
    role: 'Chief Transport Officer',
    phone: '+91 94432 10845',
    area: 'All Campus Routes',
  },
  {
    id: 'c2',
    name: 'Mr. R. Muruganandam',
    role: 'Bus Incharge (Town & ECR)',
    phone: '+91 98423 55190',
    area: 'Buses 01 – 20',
  },
  {
    id: 'c3',
    name: 'Mr. P. Velmurugan',
    role: 'Bus Incharge (Cuddalore & Outer)',
    phone: '+91 97894 22104',
    area: 'Buses 21 – 39',
  },
  {
    id: 'c4',
    name: 'Mr. K. Rajesh',
    role: 'Driver • Bus 33 (PY 01 CC 6469)',
    phone: '+91 94420 77812',
    area: 'Kottakuppam Route',
  },
];

export const OFFICIAL_ROUTE_BOARDS: OfficialRouteBoard[] = [
  {
    id: 'b1',
    title: '1yr BUS ROUTES',
    titleColor: 'maroon',
    date: '12.01.2026',
    departureTime: '04:40 PM',
    rows: [
      { code: '01', origin: 'KOTTAKUPPAM', via: 'NEW BUS STAND, MUTHIYALPET' },
      { code: '02', origin: 'LAWSPET', via: 'SARADHAMBAL KOIL, I G SQUARE' },
      { code: '03', origin: 'RAINBOW NAGAR', via: 'IYYANKUTTIPALAYAM, KATHIRKAMMAM' },
      { code: '04', origin: 'ANTHONIYAR KOVIL', via: 'CEMENT ROAD, VILLIANUR, LOCAL STAGE' },
      { code: '31', origin: 'VVP NAGAR', via: 'AGRAM, PORAIYUR, JIPMER, IYYANKUTTIPALAYAM' },
    ],
  },
  {
    id: 'b2',
    title: 'BUS ROUTES',
    titleColor: 'navy',
    date: '12.01.2026',
    departureTime: '04:20 PM',
    rows: [
      { code: '07', origin: 'CUDDALORE (OT)', via: 'KANNIYA KOVIL, KARIKALAMPAKKAM' },
      { code: '11', origin: 'CUDDALORE (DEVANAPATTINAM)', via: 'POST OFFICE, NELLIKUPPAM, MADUKARI' },
      { code: '12', origin: 'KILLYANUR', via: 'SELLIPATTU, VANUR, SEDHARAPET, TC X ROAD' },
    ],
  },
  {
    id: 'b3',
    title: 'BUS ROUTES • 12.01.2026',
    titleColor: 'maroon',
    date: '12.01.2026',
    departureTime: '04:45 PM',
    rows: [
      { code: '10', origin: 'NEYVELI', via: 'KOLIYANUR X-ROAD, PANRUTI' },
      { code: '09', origin: 'KATTAKUPPAM', via: 'MURUNGAPAKKAM, ARIANKUPPAM' },
      { code: '05', origin: 'MARAKKANAM', via: 'KALAPET, PIMS, ECR' },
      { code: '16', origin: 'JIPMER GATE', via: 'GORIMEDU, INDIRA GANDHI SQUARE' },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'Bus 33 arriving in 4 mins',
    body: 'Approaching Nellithope (My Stop) • Kottakuppam Route',
    timeAgo: '2m ago',
    group: 'TODAY',
    category: 'my_bus',
    unread: false,
    pillText: 'ETA 4:24 PM • 1.2 km away',
    iconType: 'bell',
    busId: 'bus-33',
  },
  {
    id: 'n2',
    title: 'Bus 16 slight delay (+5 mins)',
    body: 'Heavy traffic near JIPMER Gate • ETA 4:32 PM to MVIT',
    timeAgo: '14m ago',
    group: 'TODAY',
    category: 'delays',
    unread: true,
    iconType: 'delay',
    busId: 'bus-16',
  },
  {
    id: 'n3',
    title: 'Bus 33 passed Odian Salai',
    body: 'En route to Nellithope • Running on schedule • 32 km/h',
    timeAgo: '18m ago',
    group: 'TODAY',
    category: 'my_bus',
    unread: false,
    iconType: 'bus',
    busId: 'bus-33',
  },
  {
    id: 'n4',
    title: 'Evening bus schedule update',
    body: 'All campus buses depart at 4:45 PM from Main Block',
    timeAgo: 'Yesterday',
    group: 'EARLIER',
    category: 'campus',
    unread: false,
    iconType: 'announce',
  },
  {
    id: 'n5',
    title: 'Stop alert set for Nellithope',
    body: 'Alert enabled: you will be notified 5 mins before arrival',
    timeAgo: 'Yesterday',
    group: 'EARLIER',
    category: 'my_bus',
    unread: false,
    iconType: 'bell_check',
    busId: 'bus-33',
  },
  {
    id: 'n6',
    title: 'Official route board updated',
    body: '1st year & regular boards published on 12.01.2026',
    timeAgo: '2d ago',
    group: 'EARLIER',
    category: 'campus',
    unread: false,
    iconType: 'board',
  },
];

const FEATURED_BUSES: BusRecord[] = [
  {
    id: 'bus-33',
    number: '33',
    label: 'Bus 33',
    routeName: 'Kottakuppam Route',
    plate: 'PY 01 CC 6469',
    status: 'moving',
    speedKmh: 32,
    distanceKm: 1.2,
    etaMins: 4,
    etaClock: '4:24 PM',
    departedText: 'Departed Kottakuppam 4:10 PM',
    totalStops: 12,
    stopsShort: 'Kottakuppam → Pothys → Odian Salai → Nellithope',
    myStop: 'Nellithope',
    driverName: 'Mr. K. Rajesh',
    driverPhone: '+91 94420 77812',
    heading: 225,
    coordinate: { latitude: 11.9362, longitude: 79.8054 },
    path: BUS_33_PATH,
    locationText: 'Odian Salai • Villianur Rd',
    stops: [
      {
        name: 'Kottakuppam',
        time: '4:10 PM',
        state: 'passed',
        coord: { latitude: 11.9642, longitude: 79.8405 },
      },
      {
        name: 'Pothys',
        time: '4:15 PM',
        state: 'passed',
        coord: { latitude: 11.9465, longitude: 79.8268 },
      },
      {
        name: 'Odian Salai',
        time: '4:20 PM',
        state: 'current',
        coord: { latitude: 11.9382, longitude: 79.8112 },
      },
      {
        name: 'Nellithope',
        time: '4:24 PM',
        state: 'upcoming',
        isMyStop: true,
        etaMins: 4,
        coord: { latitude: 11.9336, longitude: 79.7964 },
      },
    ],
  },
  {
    id: 'bus-16',
    number: '16',
    label: 'Bus 16',
    routeName: 'JIPMER Route',
    plate: 'PY 01 CE 2184',
    status: 'parked',
    speedKmh: 0,
    distanceKm: 4.8,
    etaMins: 14,
    etaClock: '4:32 PM',
    departedText: 'Next departure 4:40 PM',
    totalStops: 9,
    stopsShort: 'Gorimedu → JIPMER Gate → Indira Gandhi Square → MVIT',
    myStop: 'JIPMER Gate',
    driverName: 'Mr. V. Aravind',
    driverPhone: '+91 98423 11402',
    heading: 180,
    coordinate: { latitude: 11.9498, longitude: 79.7995 },
    path: [
      { latitude: 11.958, longitude: 79.805 },
      { latitude: 11.9498, longitude: 79.7995 },
      { latitude: 11.933, longitude: 79.791 },
      { latitude: 11.9158, longitude: 79.7495 },
    ],
    locationText: 'MVIT Campus',
    stops: [
      { name: 'Gorimedu', time: '4:10 PM', state: 'passed', coord: { latitude: 11.958, longitude: 79.805 } },
      { name: 'JIPMER Gate', time: '4:18 PM', state: 'current', isMyStop: true, etaMins: 14, coord: { latitude: 11.9498, longitude: 79.7995 } },
      { name: 'IG Square', time: '4:26 PM', state: 'upcoming', coord: { latitude: 11.933, longitude: 79.791 } },
      { name: 'MVIT Campus', time: '4:40 PM', state: 'upcoming', coord: { latitude: 11.9158, longitude: 79.7495 } },
    ],
  },
  {
    id: 'bus-06',
    number: '06',
    label: 'Bus 06',
    routeName: 'ECR Route',
    plate: 'PY 01 CB 9012',
    status: 'parked',
    speedKmh: 0,
    distanceKm: 6.1,
    etaMins: 18,
    etaClock: '4:38 PM',
    departedText: 'Parked at MVIT Campus Bay 6',
    totalStops: 11,
    stopsShort: 'ECR → Bus Stand → Nellithope → Villianur → MVIT',
    myStop: 'Nellithope',
    driverName: 'Mr. S. Dhanapal',
    driverPhone: '+91 94431 66789',
    heading: 260,
    coordinate: { latitude: 11.9188, longitude: 79.8145 },
    path: [
      { latitude: 11.941, longitude: 79.829 },
      { latitude: 11.929, longitude: 79.818 },
      { latitude: 11.9188, longitude: 79.8145 },
      { latitude: 11.9158, longitude: 79.7495 },
    ],
    locationText: 'MVIT Campus',
    stops: [
      { name: 'ECR Junction', time: '4:05 PM', state: 'passed', coord: { latitude: 11.941, longitude: 79.829 } },
      { name: 'Bus Stand', time: '4:15 PM', state: 'current', coord: { latitude: 11.929, longitude: 79.818 } },
      { name: 'Nellithope', time: '4:24 PM', state: 'upcoming', isMyStop: true, etaMins: 18, coord: { latitude: 11.9336, longitude: 79.7964 } },
      { name: 'Villianur', time: '4:34 PM', state: 'upcoming', coord: { latitude: 11.9158, longitude: 79.7495 } },
    ],
  },
  {
    id: 'bus-01',
    number: '01',
    label: 'Bus 01',
    routeName: 'Villianur Local',
    plate: 'PY 01 CA 1104',
    status: 'parked',
    speedKmh: 0,
    distanceKm: 2.3,
    etaMins: 8,
    etaClock: '4:28 PM',
    departedText: 'Parked at MVIT Campus Bay 1',
    totalStops: 7,
    stopsShort: 'Villianur Town → Junction → MVIT Campus',
    myStop: 'Villianur Town',
    driverName: 'Mr. T. Sekar',
    driverPhone: '+91 97890 44123',
    heading: 120,
    coordinate: { latitude: 11.9142, longitude: 79.7568 },
    path: [
      { latitude: 11.912, longitude: 79.759 },
      { latitude: 11.9158, longitude: 79.7495 },
    ],
    locationText: 'MVIT Campus',
    stops: [
      { name: 'Villianur Town', time: '4:15 PM', state: 'passed', coord: { latitude: 11.912, longitude: 79.759 } },
      { name: 'Junction', time: '4:21 PM', state: 'current', coord: { latitude: 11.914, longitude: 79.754 } },
      { name: 'MVIT Campus', time: '4:28 PM', state: 'upcoming', coord: { latitude: 11.9158, longitude: 79.7495 } },
    ],
  },
  {
    id: 'bus-12',
    number: '12',
    label: 'Bus 12',
    routeName: 'Pondicherry Town Route',
    plate: 'PY 01 CD 5541',
    status: 'parked',
    speedKmh: 0,
    distanceKm: 7.4,
    etaMins: 21,
    etaClock: '4:41 PM',
    departedText: 'Parked at MVIT Campus Bay 12',
    totalStops: 14,
    stopsShort: 'New Bus Stand → Mission St → MG Rd → MVIT',
    myStop: 'New Bus Stand',
    driverName: 'Mr. M. Saravanan',
    driverPhone: '+91 98423 77880',
    heading: 90,
    coordinate: { latitude: 11.9315, longitude: 79.8255 },
    path: [
      { latitude: 11.9315, longitude: 79.8255 },
      { latitude: 11.9158, longitude: 79.7495 },
    ],
    locationText: 'MVIT Campus',
    stops: [
      { name: 'New Bus Stand', time: '4:12 PM', state: 'passed', coord: { latitude: 11.9315, longitude: 79.8255 } },
      { name: 'Mission St', time: '4:20 PM', state: 'current', coord: { latitude: 11.934, longitude: 79.832 } },
      { name: 'MG Road', time: '4:28 PM', state: 'upcoming', coord: { latitude: 11.931, longitude: 79.828 } },
      { name: 'MVIT Campus', time: '4:41 PM', state: 'upcoming', coord: { latitude: 11.9158, longitude: 79.7495 } },
    ],
  },
];

const EXTRA_ROUTES: Array<{
  num: string;
  route: string;
  plate: string;
  stopsShort: string;
  status: BusStatus;
  speed: number;
  eta: number;
}> = [
  { num: '02', route: 'Lawspet Route', plate: 'PY 01 CA 1109', stopsShort: 'Lawspet → Saradhambal Koil → IG Square → MVIT', status: 'moving', speed: 28, eta: 9 },
  { num: '03', route: 'Rainbow Nagar Route', plate: 'PY 01 CA 1118', stopsShort: 'Rainbow Nagar → Kathirkammam → MVIT', status: 'moving', speed: 34, eta: 11 },
  { num: '04', route: 'Anthoniyar Kovil Route', plate: 'PY 01 CA 1126', stopsShort: 'Anthoniyar Kovil → Cement Rd → Villianur', status: 'parked', speed: 0, eta: 0 },
  { num: '05', route: 'Marakkanam Route', plate: 'PY 01 CB 2041', stopsShort: 'Marakkanam → Kalapet → ECR → MVIT', status: 'moving', speed: 41, eta: 16 },
  { num: '07', route: 'Cuddalore (OT) Route', plate: 'PY 01 CB 3102', stopsShort: 'Cuddalore OT → Kanniya Kovil → MVIT', status: 'moving', speed: 38, eta: 19 },
  { num: '08', route: 'Ariankuppam Route', plate: 'PY 01 CB 3418', stopsShort: 'Ariankuppam → Thavalakuppam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '09', route: 'Kattakuppam Route', plate: 'PY 01 CB 3890', stopsShort: 'Kattakuppam → Murungapakkam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '10', route: 'Neyveli Route', plate: 'PY 01 CC 4021', stopsShort: 'Neyveli → Panruti → Koliyanur → MVIT', status: 'moving', speed: 44, eta: 24 },
  { num: '11', route: 'Devanapattinam Route', plate: 'PY 01 CC 4115', stopsShort: 'Devanapattinam → Nellikuppam → Madukari', status: 'parked', speed: 0, eta: 0 },
  { num: '13', route: 'Bahour Route', plate: 'PY 01 CD 5602', stopsShort: 'Bahour → Kirumampakkam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '14', route: 'Mudaliarpet Route', plate: 'PY 01 CD 5809', stopsShort: 'Mudaliarpet → 100 Ft Rd → MVIT', status: 'moving', speed: 29, eta: 8 },
  { num: '15', route: 'Reddiarpalayam Route', plate: 'PY 01 CE 1922', stopsShort: 'Reddiarpalayam → Moolakulam → MVIT', status: 'moving', speed: 31, eta: 7 },
  { num: '17', route: 'Muthialpet Route', plate: 'PY 01 CE 2301', stopsShort: 'Muthialpet → Solai Nagar → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '18', route: 'Kalapet Express', plate: 'PY 01 CE 2499', stopsShort: 'Kalapet → University Gate → ECR → MVIT', status: 'moving', speed: 36, eta: 13 },
  { num: '19', route: 'Thirubuvanai Route', plate: 'PY 01 CE 2714', stopsShort: 'Thirubuvanai → Madagadipet → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '20', route: 'Tindivanam Route', plate: 'PY 01 CF 3012', stopsShort: 'Tindivanam → Mailam → Sedharapet → MVIT', status: 'nodata', speed: 0, eta: 0 },
  { num: '21', route: 'Katterikuppam Route', plate: 'PY 01 CF 3118', stopsShort: 'Katterikuppam → Pathukannu → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '22', route: 'Sedarapet Route', plate: 'PY 01 CF 3290', stopsShort: 'Sedarapet → Karasur → MVIT', status: 'moving', speed: 30, eta: 10 },
  { num: '23', route: 'Nettapakkam Route', plate: 'PY 01 CF 3412', stopsShort: 'Nettapakkam → Kariamanickam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '24', route: 'Saram Route', plate: 'PY 01 CG 4088', stopsShort: 'Saram → Kamaraj Salai → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '25', route: 'White Town Route', plate: 'PY 01 CG 4192', stopsShort: 'Rock Beach → Mission St → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '26', route: 'Moolakulam Route', plate: 'PY 01 CG 4280', stopsShort: 'Moolakulam → Marie Oulgaret → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '27', route: 'Korkadu Route', plate: 'PY 01 CG 4410', stopsShort: 'Korkadu → Mangalam → MVIT', status: 'nodata', speed: 0, eta: 0 },
  { num: '28', route: 'Karikalampakkam Route', plate: 'PY 01 CH 5011', stopsShort: 'Karikalampakkam → Abishegapakkam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '29', route: 'Panruti Route', plate: 'PY 01 CH 5120', stopsShort: 'Panruti → Nellikuppam → MVIT', status: 'moving', speed: 42, eta: 22 },
  { num: '30', route: 'Villupuram Route', plate: 'PY 01 CH 5288', stopsShort: 'Villupuram → Kandamangalam → MVIT', status: 'moving', speed: 46, eta: 17 },
  { num: '31', route: 'VVP Nagar Route', plate: 'PY 01 CJ 6012', stopsShort: 'VVP Nagar → Agram → Poraiyur → JIPMER', status: 'parked', speed: 0, eta: 0 },
  { num: '32', route: 'Koodapakkam Route', plate: 'PY 01 CJ 6144', stopsShort: 'Koodapakkam → Ossudu → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '34', route: 'Pudupalayam Route', plate: 'PY 01 CK 7019', stopsShort: 'Pudupalayam → Manjakuppam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '35', route: 'PIMS Route', plate: 'PY 01 CK 7125', stopsShort: 'PIMS → Ganapathichettikulam → MVIT', status: 'nodata', speed: 0, eta: 0 },
  { num: '36', route: 'Arumparthapuram Route', plate: 'PY 01 CK 7290', stopsShort: 'Arumparthapuram → Sulthanpet → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '37', route: 'Auroville Route', plate: 'PY 01 CL 8011', stopsShort: 'Auroville → Kuilapalayam → MVIT', status: 'nodata', speed: 0, eta: 0 },
  { num: '38', route: 'Thavalakuppam Route', plate: 'PY 01 CL 8190', stopsShort: 'Thavalakuppam → Poornankuppam → MVIT', status: 'parked', speed: 0, eta: 0 },
  { num: '39', route: 'Madagadipet Express', plate: 'PY 01 CL 8320', stopsShort: 'Madagadipet → Kariamanickam → MVIT', status: 'nodata', speed: 0, eta: 0 },
];

export const INITIAL_BUSES: BusRecord[] = [
  ...FEATURED_BUSES,
  ...EXTRA_ROUTES.map((item, idx) => {
    const latOffset = ((idx % 7) - 3) * 0.008;
    const lngOffset = ((idx % 5) - 2) * 0.011;
    const coord = {
      latitude: MVIT_CAMPUS_COORD.latitude + 0.014 + latOffset,
      longitude: MVIT_CAMPUS_COORD.longitude + 0.032 + lngOffset,
    };
    const stopsArr = item.stopsShort.split('→').map((s) => s.trim());
    return {
      id: `bus-${item.num}`,
      number: item.num,
      label: `Bus ${item.num}`,
      routeName: item.route,
      plate: item.plate,
      status: item.status,
      speedKmh: item.speed,
      distanceKm: item.status === 'moving' ? Number((1.5 + (idx % 6) * 0.9).toFixed(1)) : 0,
      etaMins: item.eta,
      etaClock: item.eta > 0 ? `4:${String(20 + item.eta).padStart(2, '0')} PM` : '—',
      departedText:
        item.status === 'moving'
          ? `Departed ${stopsArr[0]} 4:05 PM`
          : item.status === 'nodata'
            ? 'GPS signal unavailable'
            : `Parked at MVIT Campus Bay ${item.num}`,
      totalStops: Math.max(6, stopsArr.length + 4),
      stopsShort: item.stopsShort,
      myStop: stopsArr[Math.min(1, stopsArr.length - 1)] || 'Nellithope',
      driverName: `Mr. Driver ${item.num}`,
      driverPhone: `+91 94430 ${String(10000 + idx * 173).slice(0, 5)}`,
      heading: (idx * 37) % 360,
      coordinate: coord,
      path: [coord, MVIT_CAMPUS_COORD],
      locationText: item.status === 'moving' ? `${stopsArr[0]} • On route` : item.status === 'nodata' ? 'No GPS signal' : 'MVIT Campus',
      stops: stopsArr.slice(0, 4).map((name, sIdx) => ({
        name,
        time: `4:${String(10 + sIdx * 6).padStart(2, '0')} PM`,
        state: sIdx === 0 ? 'passed' : sIdx === 1 ? 'current' : 'upcoming',
        isMyStop: sIdx === stopsArr.length - 1 || sIdx === 1,
        etaMins: sIdx >= 1 ? Math.max(3, item.eta - sIdx * 2) : undefined,
        coord,
      })),
    } satisfies BusRecord;
  }),
];

export const ALL_STOPS = [
  'Nellithope',
  'Odian Salai',
  'Pothys',
  'Kottakuppam',
  'JIPMER Gate',
  'Indira Gandhi Square',
  'Villianur Town',
  'New Bus Stand',
  'Lawspet',
  'Rainbow Nagar',
  'Kalapet',
];
