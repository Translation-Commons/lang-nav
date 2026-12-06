import React, { PropsWithChildren, useCallback, useMemo, useState } from 'react';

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

type DigitalSupportContextType = {
  openTiers: DigitalSupportTier[];
  setOpenTiers: React.Dispatch<React.SetStateAction<DigitalSupportTier[]>>;
  toggleTier: (tier: DigitalSupportTier) => void;

  openCats: DigitalSupportCategory[];
  setOpenCats: React.Dispatch<React.SetStateAction<DigitalSupportCategory[]>>;
  toggleCat: (cat: DigitalSupportCategory) => void;

  visibleColumns: DigitalSupportColumn[];

  showValues: boolean;
  setShowValues: React.Dispatch<React.SetStateAction<boolean>>;
  cellDesign: CellDesign;
  setCellDesign: React.Dispatch<React.SetStateAction<CellDesign>>;

  includeAI: boolean;
  setIncludeAI: React.Dispatch<React.SetStateAction<boolean>>;

  showPop: boolean;
  setShowPop: React.Dispatch<React.SetStateAction<boolean>>;
  showLiteracy: boolean;
  setShowLiteracy: React.Dispatch<React.SetStateAction<boolean>>;
};

const DigitalSupportContext = React.createContext<DigitalSupportContextType>({
  openTiers: [],
  setOpenTiers: () => {},
  toggleTier: () => {},

  openCats: [],
  setOpenCats: () => {},
  toggleCat: () => {},

  visibleColumns: [],

  showValues: false,
  setShowValues: () => {},
  cellDesign: CellDesign.Pie,
  setCellDesign: () => {},
  includeAI: false,
  setIncludeAI: () => {},

  showPop: false,
  setShowPop: () => {},
  showLiteracy: false,
  setShowLiteracy: () => {},
});

export const DigitalSupportProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [openTiers, setOpenTiers] = useState<DigitalSupportTier[]>(AllDigitalSupportTiers);
  const [showValues, setShowValues] = useState(false);
  const [cellDesign, setCellDesign] = useState(CellDesign.Pie);
  const [openCats, setOpenCats] = useState<DigitalSupportCategory[]>(AllDigitalSupportCategories);
  const [includeAI, setIncludeAI] = useState(DIGITAL_SUPPORT_INCLUDE_AI_BY_DEFAULT);
  const [showPop, setShowPop] = useState(false);
  const [showLiteracy, setShowLiteracy] = useState(false);
  const toggleTier = useCallback((tier: DigitalSupportTier) => {
    setOpenTiers((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier],
    );
  }, []);
  const toggleCat = useCallback((cat: DigitalSupportCategory) => {
    setOpenCats((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  }, []);

  const visibleColumns: DigitalSupportColumn[] = useMemo(() => {
    return Object.values(DigitalSupportTier)
      .filter((v) => typeof v === 'number')
      .flatMap((tier) => [
        { tier, showData: !openTiers.includes(tier) },
        ...DigitalSupportTierCategories[tier].flatMap((cat) => [
          {
            tier,
            cat,
            showData:
              openTiers.includes(tier) &&
              !openCats.includes(cat) &&
              (!isCategoryAI(cat) || includeAI),
          },
          ...DigitalSupportCategoryFactors[cat].map((factor) => ({
            tier,
            cat,
            factor,
            showData:
              openTiers.includes(tier) &&
              openCats.includes(cat) &&
              (!isCategoryAI(cat) || includeAI),
          })),
        ]),
      ]);
  }, [openTiers, openCats, includeAI]);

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

        showValues,
        setShowValues,
        cellDesign,
        setCellDesign,

        includeAI,
        setIncludeAI,

        showPop,
        setShowPop,
        showLiteracy,
        setShowLiteracy,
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
