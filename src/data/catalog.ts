import type { LucideIcon } from 'lucide-react';
import {
  Armchair,
  BadgeCheck,
  BatteryCharging,
  Boxes,
  Building2,
  Cog,
  Cone,
  Container,
  Cpu,
  Dumbbell,
  Factory,
  Fan,
  Fence,
  Gift,
  Glasses,
  Hammer,
  HeartPulse,
  Home,
  Layers,
  Lightbulb,
  Package,
  PawPrint,
  Pill,
  Plane,
  Printer,
  Shirt,
  ShoppingBag,
  Sofa,
  Sparkles,
  Truck,
  Tractor,
  Warehouse,
  Wrench,
  Zap,
} from 'lucide-react';

export const heroCategories: { label: string; icon: LucideIcon; target: string }[] = [
  { label: 'Manufacturing & Processing Machinery', icon: Cog, target: '#manufacturing' },
  { label: 'Construction & Decoration', icon: Building2, target: '#construction' },
  { label: 'Transportation', icon: Truck, target: '#transportation' },
  { label: 'Consumer Electronics', icon: Cpu, target: '/buyer-leads?category=electronics' },
  { label: 'Light Industry & Daily Use', icon: ShoppingBag, target: '/buyer-leads?category=packaging' },
  { label: 'Agriculture & Food', icon: Tractor, target: '/buyer-leads?category=agriculture' },
  { label: 'Health & Medicine', icon: HeartPulse, target: '/buyer-leads?category=agriculture' },
  { label: 'Packaging & Printing', icon: Package, target: '/buyer-leads?category=packaging' },
];

export const quickTiles = [
  {
    title: 'Secured Trading Service',
    sub: 'Escrow-style protection & verified suppliers',
    icon: BadgeCheck,
    tone: 'green',
    to: '/trade-desk#risk',
  },
  {
    title: 'SMART EXPO',
    sub: 'Discover new products and trade events',
    icon: Boxes,
    tone: 'blue',
    to: '/suppliers#events',
  },
  {
    title: 'Leading Factory',
    sub: 'Audited manufacturing partners',
    icon: Factory,
    tone: 'indigo',
    to: '/suppliers#platforms',
  },
  {
    title: 'Selected Supplier',
    sub: 'Curated sourcing for active RFQs',
    icon: Sparkles,
    tone: 'gold',
    to: '/suppliers#workflow',
  },
];

export const trendingProducts = [
  { name: 'Vehicle Parts', image: '/assets/photos/trend-vehicle-parts.jpg', icon: Truck },
  { name: 'Metallic Processing Machinery', image: '/assets/photos/trend-metal-machinery.jpg', icon: Cog },
  { name: 'Pump & Vacuum Equipment', image: '/assets/photos/trend-pump.jpg', icon: Fan },
  { name: 'Engineering & Construction Machinery', image: '/assets/photos/trend-construction.jpg', icon: Cone },
  { name: 'Yiwu Market', image: '/assets/photos/trend-yiwu.jpg', icon: Gift },
  { name: 'Gifts Festival', image: '/assets/photos/trend-gifts.jpg', icon: Gift },
  { name: 'Construction & Decoration', image: '/assets/photos/trend-decoration.jpg', icon: Home },
  { name: 'Office Stationery', image: '/assets/photos/trend-stationery.jpg', icon: Printer },
  { name: 'Passenger Vehicles', image: '/assets/photos/trend-vehicles.jpg', icon: Zap },
  { name: 'Consumer Electronics', image: '/assets/photos/trend-electronics.jpg', icon: BatteryCharging },
  { name: 'Pet Essentials', image: '/assets/photos/trend-pet.jpg', icon: PawPrint },
  { name: 'Fashion Accessories', image: '/assets/photos/trend-fashion.jpg', icon: Glasses },
];

export interface ProductCard {
  name: string;
  image: string;
  icon: LucideIcon;
  q?: string;
}

export interface CategoryBlock {
  id: string;
  title: string;
  blurb: string;
  heroImage: string;
  heroIcon: LucideIcon;
  tone: 'lavender' | 'sand' | 'cream';
  items: ProductCard[];
}

export const categoryBlocks: CategoryBlock[] = [
  {
    id: 'manufacturing',
    title: 'Manufacturing & Processing Machinery',
    blurb: 'Production lines, workshop machines and factory essentials from audited makers.',
    heroImage: '/assets/photos/cnc-machine.jpg',
    heroIcon: Factory,
    tone: 'lavender',
    items: [
      { name: 'Excavators', image: '/assets/photos/excavators.jpg', icon: Cone, q: 'Excavators' },
      { name: 'Farm Tractor', image: '/assets/photos/farm-tractor.jpg', icon: Tractor, q: 'Tractor' },
      { name: 'China Machinery', image: '/assets/photos/china-machinery.jpg', icon: Factory, q: 'Industrial machinery' },
      { name: 'CNC Machine', image: '/assets/photos/cnc-machine.jpg', icon: Cpu, q: 'CNC machine' },
      { name: 'Cutting Machine', image: '/assets/photos/cutting-machine.jpg', icon: Layers, q: 'Cutting machine' },
      { name: 'Egg Incubator', image: '/assets/photos/egg-incubator.jpg', icon: Boxes, q: 'Egg incubator' },
      { name: 'Laser Machine', image: '/assets/photos/laser-machine.jpg', icon: Zap, q: 'Laser machine' },
      { name: 'Rice Milling Machine', image: '/assets/photos/rice-milling-machine.jpg', icon: Wrench, q: 'Rice milling machine' },
    ],
  },
  {
    id: 'construction',
    title: 'Construction & Decoration',
    blurb: 'Building materials, prefab structures and finishing products for projects of any size.',
    heroImage: '/assets/photos/prefab-house.jpg',
    heroIcon: Building2,
    tone: 'sand',
    items: [
      { name: 'Wire Mesh', image: '/assets/photos/wire-mesh.jpg', icon: Layers, q: 'Wire mesh' },
      { name: 'Prefab House', image: '/assets/photos/prefab-house.jpg', icon: Home, q: 'Prefab house' },
      { name: 'Container House', image: '/assets/photos/container-house.jpg', icon: Container, q: 'Container house' },
      { name: 'WPC', image: '/assets/photos/wpc.jpg', icon: Layers, q: 'WPC decking' },
      { name: 'Bathtub', image: '/assets/photos/bathtub.jpg', icon: Armchair, q: 'Bathtub' },
      { name: 'Sink', image: '/assets/photos/sink.jpg', icon: Wrench, q: 'Kitchen sink' },
      { name: 'Door Hardware', image: '/assets/photos/door-hardware.jpg', icon: Hammer, q: 'Door hardware' },
      { name: 'Fence', image: '/assets/photos/fence.jpg', icon: Fence, q: 'Fence' },
    ],
  },
  {
    id: 'transportation',
    title: 'Transportation',
    blurb: 'Commercial vehicles, two-wheelers and logistics equipment for fleet buyers.',
    heroImage: '/assets/photos/forklift.jpg',
    heroIcon: Truck,
    tone: 'cream',
    items: [
      { name: 'Forklift', image: '/assets/photos/forklift.jpg', icon: Warehouse, q: 'Forklift' },
      { name: 'Ambulance', image: '/assets/photos/ambulance.jpg', icon: HeartPulse, q: 'Ambulance' },
      { name: 'Electric Bike', image: '/assets/photos/electric-bike.jpg', icon: Zap, q: 'Electric bike' },
      { name: 'Sightseeing Bus', image: '/assets/photos/sightseeing-bus.jpg', icon: Truck, q: 'Sightseeing bus' },
      { name: 'Motorcycle', image: '/assets/photos/motorcycle.jpg', icon: Zap, q: 'Motorcycle' },
      { name: 'Storage Cage', image: '/assets/photos/storage-cage.jpg', icon: Container, q: 'Storage cage' },
      { name: 'Food Truck', image: '/assets/photos/food-truck.jpg', icon: Truck, q: 'Food truck' },
      { name: 'Electric Tricycle', image: '/assets/photos/electric-tricycle.jpg', icon: Truck, q: 'Electric tricycle' },
    ],
  },
];

export interface ServiceCard {
  title: string;
  blurb: string;
  image: string;
  stat: string;
  links: { label: string; icon: LucideIcon; to: string }[];
}

export const serviceCards: ServiceCard[] = [
  {
    title: 'Source from Industrial Hubs',
    blurb: 'Verified factories, group-buy pricing and consolidated shipping from Asia’s leading clusters.',
    image: '/assets/photos/service-factory.jpg',
    stat: '3,800+ audited factories',
    links: [
      { label: 'Lights & Construction', icon: Lightbulb, to: '/suppliers?q=construction' },
      { label: 'Agriculture & Raw Materials', icon: Tractor, to: '/buyer-leads?category=agriculture' },
      { label: 'Daily Use', icon: ShoppingBag, to: '/suppliers?q=consumer' },
    ],
  },
  {
    title: 'MEI Awards-Winning Products',
    blurb: 'Award-recognised manufacturing excellence, shortlisted by our sourcing editors.',
    image: '/assets/photos/service-awards.jpg',
    stat: '420+ award-winning SKUs',
    links: [
      { label: 'Electronics & Power', icon: BatteryCharging, to: '/buyer-leads?category=energy' },
      { label: 'Machinery', icon: Cog, to: '/buyer-leads?category=machinery' },
      { label: 'Consumer Goods', icon: Gift, to: '/suppliers?q=consumer' },
    ],
  },
  {
    title: 'Customize Your Products',
    blurb: 'Private label, OEM packaging and small-batch customisation with sample verification.',
    image: '/assets/photos/service-custom.jpg',
    stat: '48h sample coordination',
    links: [
      { label: 'Apparel & Prints', icon: Shirt, to: '/suppliers?q=apparel' },
      { label: 'Packaging', icon: Package, to: '/buyer-leads?category=packaging' },
      { label: 'Gift Boxes', icon: Gift, to: '/suppliers?q=gift' },
    ],
  },
  {
    title: 'SMART EXPO',
    blurb: 'Meet reliable suppliers online and in person at curated international trade shows.',
    image: '/assets/photos/service-expo.jpg',
    stat: '12 trade missions / year',
    links: [
      { label: 'Consumer Electronics', icon: Cpu, to: '/suppliers?q=electronics' },
      { label: 'Transportation', icon: Truck, to: '/suppliers?q=transport' },
      { label: 'Security & Energy', icon: Zap, to: '/buyer-leads?category=energy' },
    ],
  },
];

export interface TradeShow {
  name: string;
  date: string;
  location: string;
  tag: string;
  image?: string;
  accent: string;
}

export const tradeShows: TradeShow[] = [
  {
    name: 'Hangzhou International Humanoid Robot and Robotics Show',
    date: 'May 27–29, 2027',
    location: 'Hangzhou, China',
    tag: 'Robotics',
    image: '/assets/photos/event-robot.jpg',
    accent: '#2c62d6',
  },
  {
    name: 'International Fastener Show China 2027',
    date: 'May 20–22, 2027',
    location: 'Shanghai, China',
    tag: 'Fasteners',
    image: '/assets/photos/event-fashion.jpg',
    accent: '#168a8a',
  },
  {
    name: 'SECON & eGISEC 2027',
    date: 'March 17–19, 2027',
    location: 'Seoul, South Korea',
    tag: 'Security',
    image: '/assets/photos/event-secure.jpg',
    accent: '#d6382f',
  },
];

export interface HotItem {
  title: string;
  image: string;
  icon: LucideIcon;
  links: string[];
}

export const hotItems: HotItem[] = [
  {
    title: 'Furniture',
    image: '/assets/photos/hot-furniture.jpg',
    icon: Sofa,
    links: ['Home Furniture', 'Commercial Furniture', 'Outdoor Furniture', 'Furniture Parts'],
  },
  {
    title: 'Apparel & Clothing',
    image: '/assets/photos/hot-apparel.jpg',
    icon: Shirt,
    links: ['Women’s Clothing', 'Men’s Clothing', 'Underwear & Sleepwear', 'Sportswear & Yoga Wear'],
  },
  {
    title: 'Auto Parts & Accessories',
    image: '/assets/photos/hot-auto.jpg',
    icon: Wrench,
    links: ['Auto Engine Parts', 'Auto Body Parts', 'Auto Electrical Parts', 'Suspension & Steering'],
  },
  {
    title: 'Bags, Cases & Luggage',
    image: '/assets/photos/hot-bags.jpg',
    icon: ShoppingBag,
    links: ['Shopping Bags', 'Paper Bags', 'Luggage & Travel Bags', 'Wallets & Holders'],
  },
  {
    title: 'Computer Products',
    image: '/assets/photos/hot-computer.jpg',
    icon: Cpu,
    links: ['Laptop Accessories', 'Computer Parts', 'Network Devices', 'Tablet Accessories'],
  },
  {
    title: 'Consumer Electronics',
    image: '/assets/photos/hot-lighting.jpg',
    icon: Lightbulb,
    links: ['Earphones & Headphones', 'Portable Speakers', 'Smart Watches', 'Cameras & Drones'],
  },
];

export const footerProductLinks = [
  'Furniture',
  'Apparel & Clothing',
  'Auto Parts & Accessories',
  'Bags, Cases & Luggage',
  'Computer Products',
  'Consumer Electronics',
  'Home Appliances',
  'Building & Construction',
  'Lights & Lighting',
  'Machinery',
];

export const extraIcons = { Armchair, Dumbbell, Glasses, Pill, Plane };
