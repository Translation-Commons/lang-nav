import React, { PropsWithChildren, useCallback, useMemo, useState } from 'react';

import { getNumericEnumValues } from '@shared/lib/enumUtils';

import {
  AllDigitalSupportCategories,
  AllDigitalSupportTiers,
  DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT,
  DigitalSupportCategory,
  DigitalSupportCategoryFactors,
  DigitalSupportColumn,
  DigitalSupportTier,
  DigitalSupportTierCategories,
  isCategoryAI,
} from './DigitalSupportTypes';

export enum CellDesign {
  Pie = 'Pie / Harvey Ball',
  PartialRectangle = 'Progress Bar',
  FullRectangle = 'Solid Bar',
  Meter = 'Meter',
}

type DIGITAL_SUPPORT_VISIBLE_TOGGLE = 'numbers' | 'ai' | 'pop' | 'literacy' | 'use' | 'pin';

type DigitalSupportContextType = {
  openTiers: DigitalSupportTier[];
  setOpenTiers: React.Dispatch<React.SetStateAction<DigitalSupportTier[]>>;
  toggleTier: (tier: DigitalSupportTier) => void;

  openCats: DigitalSupportCategory[];
  setOpenCats: React.Dispatch<React.SetStateAction<DigitalSupportCategory[]>>;
  toggleCat: (cat: DigitalSupportCategory) => void;

  visibleColumns: DigitalSupportColumn[];

  cellDesign: CellDesign;
  setCellDesign: React.Dispatch<React.SetStateAction<CellDesign>>;

  visible: Record<DIGITAL_SUPPORT_VISIBLE_TOGGLE, boolean>;
  toggleVisible: (key: DIGITAL_SUPPORT_VISIBLE_TOGGLE) => void;
};

const DigitalSupportContext = React.createContext<DigitalSupportContextType>({
  openTiers: [],
  setOpenTiers: () => {},
  toggleTier: () => {},

  openCats: [],
  setOpenCats: () => {},
  toggleCat: () => {},

  visibleColumns: [],

  cellDesign: CellDesign.Pie,
  setCellDesign: () => {},

  visible: {
    numbers: false,
    ai: false,
    pop: false,
    literacy: false,
    use: true,
    pin: false,
  },
  toggleVisible: () => {},
});

export const DigitalSupportProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [openTiers, setOpenTiers] = useState<DigitalSupportTier[]>(AllDigitalSupportTiers);
  const [cellDesign, setCellDesign] = useState(CellDesign.Pie);
  const [openCats, setOpenCats] = useState<DigitalSupportCategory[]>(AllDigitalSupportCategories);
  const [visible, setVisible] = useState<Record<DIGITAL_SUPPORT_VISIBLE_TOGGLE, boolean>>({
    numbers: false,
    ai: DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT,
    pop: false,
    literacy: false,
    use: true,
    pin: false,
  });

  const toggleTier = useCallback((tier: DigitalSupportTier) => {
    setOpenTiers((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier],
    );
  }, []);
  const toggleCat = useCallback((cat: DigitalSupportCategory) => {
    setOpenCats((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  }, []);
  const toggleVisible = useCallback((key: DIGITAL_SUPPORT_VISIBLE_TOGGLE) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const visibleColumns: DigitalSupportColumn[] = useMemo(() => {
    return getNumericEnumValues(DigitalSupportTier).flatMap((tier) => [
      { tier, showData: !openTiers.includes(tier) },
      ...DigitalSupportTierCategories[tier].flatMap((cat) => [
        {
          tier,
          cat,
          showData:
            openTiers.includes(tier) &&
            !openCats.includes(cat) &&
            (!isCategoryAI(cat) || visible.ai),
        },
        ...DigitalSupportCategoryFactors[cat].map((factor) => ({
          tier,
          cat,
          factor,
          showData:
            openTiers.includes(tier) &&
            openCats.includes(cat) &&
            (!isCategoryAI(cat) || visible.ai),
        })),
      ]),
    ]);
  }, [openTiers, openCats, visible.ai]);

  return (
    <DigitalSupportContext.Provider
      value={{
        openTiers,
        setOpenTiers,
        toggleTier,

        openCats,
        setOpenCats,
        toggleCat,

        visibleColumns,

        visible,
        toggleVisible,

        cellDesign,
        setCellDesign,
      }}
    >
      {children}
    </DigitalSupportContext.Provider>
  );
};

export const useDigitalSupportContext = () => {
  return React.useContext(DigitalSupportContext);
};

export default DigitalSupportContext;
