import { Province, Regency, District, Village } from '../types';

const API_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';

export const wilayahService = {
  getProvinces: async (): Promise<Province[]> => {
    const res = await fetch(`${API_BASE}/provinces.json`);
    return res.json();
  },
  getRegencies: async (provinceId: string): Promise<Regency[]> => {
    const res = await fetch(`${API_BASE}/regencies/${provinceId}.json`);
    return res.json();
  },
  getDistricts: async (regencyId: string): Promise<District[]> => {
    const res = await fetch(`${API_BASE}/districts/${regencyId}.json`);
    return res.json();
  },
  getVillages: async (districtId: string): Promise<Village[]> => {
    const res = await fetch(`${API_BASE}/villages/${districtId}.json`);
    return res.json();
  }
};

export const postalCodeService = {
  search: async (query: string): Promise<any> => {
    const sources = [
      `https://kodepos.vercel.app/search?q=${encodeURIComponent(query)}`,
      `https://kodepos-2d7pt0p7g-f0r-es.vercel.app/search?q=${encodeURIComponent(query)}`
    ];

    for (const url of sources) {
      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data && data.data && data.data.length > 0) {
          return data.data;
        }
      } catch (err) {
        console.warn(`Failed to fetch from ${url}`);
      }
    }
    return null;
  }
};
