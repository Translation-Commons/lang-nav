import {
  ListTreeIcon,
  MapIcon,
  PlayingCardsFanIcon,
  ScatterChartIcon,
  SheetIcon,
  TableIcon,
  ToolCaseIcon,
} from 'lucide-react';
import React from 'react';

import { View } from '@features/params/PageParamTypes';

export function getViewIcon(view: View): React.ReactNode {
  switch (view) {
    case View.CardList:
      return <PlayingCardsFanIcon />;
    case View.Hierarchy:
      return <ListTreeIcon />;
    case View.Map:
      return <MapIcon />;
    case View.Table:
      return <SheetIcon />;
    case View.Compare:
      return <TableIcon />;
    case View.Reports:
      return <ToolCaseIcon />;
    case View.Chart:
      return <ScatterChartIcon />;
  }
}

export function getViewLabel(view: View): string {
  switch (view) {
    case View.CardList:
      return 'Card List';
    case View.Hierarchy:
      return 'Hierarchy';
    case View.Map:
      return 'Map';
    case View.Table:
      return 'Table';
    case View.Compare:
      return 'Compare';
    case View.Reports:
      return 'Tools';
    case View.Chart:
      return 'Chart';
  }
}
