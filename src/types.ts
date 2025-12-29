export interface GymColors {
  bgPrimary: string;
  bgSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  textOnDark: string;
}

export interface Gym {
  id: string;
  name: string;
  perClass: number;
  annFee: number;
  colors: GymColors;
  programs: string[];
}

export interface ClassSlot {
  program: string | null;
  status: 'confirmed' | 'interested';
  startDate: string | null;
  isSecondClass: boolean;
}

export interface Kid {
  id: number;
  gender: 'girl' | 'boy';
  name: string;
  age: number | null;
  classSlots: ClassSlot[];
  annFee: boolean;
}

export interface SavedOption {
  id: number;
  gym: Gym;
  kids: Kid[];
  month: number;
  year: number;
  timestamp: Date;
}

export interface Special {
  id: number;
  name: string;
  type: 'waive_ann_fee' | 'percent_off' | 'amount_off';
  value: number;
  target: 'all' | 'kid' | 'class';
  targetKidId?: number;
  targetSlotIdx?: number;
}







