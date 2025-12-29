import { Gym } from '../types';

export const gyms: Gym[] = [
  { 
    id: 'oas', 
    name: 'Oasis Gymnastics', 
    perClass: 31.25, 
    annFee: 55, 
    colors: {
      bgPrimary: '#3e266b',
      bgSecondary: '#2a1a4a',
      accentPrimary: '#3eb29f',
      accentSecondary: '#3e266b',
      textOnDark: '#ffffff'
    },
    programs: ['Advanced Junior', 'Girls L1', 'Girls L2', 'Girls L3', 'Junior', 'Lil Ninja', 'Ninja L1', 'Parent Tot', 'Preschool', 'Rec Tumbling']
  },
  { 
    id: 'sgt', 
    name: 'Scottsdale Gymnastics', 
    perClass: 35.75, 
    annFee: 55, 
    colors: {
      bgPrimary: '#1f1f1f',
      bgSecondary: '#141414',
      accentPrimary: '#c72b12',
      accentSecondary: '#8a1e0d',
      textOnDark: '#e6e6e6'
    },
    programs: ['Advanced Junior', 'Girls L1', 'Girls L2', 'Girls L3', 'Junior', 'Lil Ninja', 'Ninja L1', 'Ninja L2', 'Ninja L3', 'Preschool', 'Rec Tumbling & Tramp']
  },
  { 
    id: 'est', 
    name: 'Estrella Gymnastics', 
    perClass: 30.00, 
    annFee: 55, 
    colors: {
      bgPrimary: '#011837',
      bgSecondary: '#010d1f',
      accentPrimary: '#4a90d9',
      accentSecondary: '#011837',
      textOnDark: '#ffffff'
    },
    programs: ['Advanced Junior', 'Girls L1', 'Girls L2', 'Girls L3', 'Junior', 'Lil Ninja', 'Ninja L1', 'Ninja L2', 'Preschool', 'Tumbling']
  }
];







