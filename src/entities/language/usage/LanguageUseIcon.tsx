import {
  ArchiveIcon,
  CircleQuestionMarkIcon,
  FlameIcon,
  GraduationCapIcon,
  LandmarkIcon,
  MessagesSquareIcon,
  PencilRulerIcon,
  TreeDeciduousIcon,
} from 'lucide-react';

import enforceExhaustiveSwitch from '@shared/lib/enforceExhaustiveness';

import { getLanguageUseColor } from '@strings/LanguageUseStrings';

import LanguageUse from './LanguageUse';

type Props = {
  use: LanguageUse;
  colored?: boolean;
};

const LanguageUseIcon = ({ use = LanguageUse.Undetermined, colored }: Props) => {
  const style = colored ? { color: `var(--${getLanguageUseColor(use)})` } : undefined;

  switch (use) {
    case LanguageUse.Standard:
      return <GraduationCapIcon style={style} />;
    case LanguageUse.Institutional:
      return <LandmarkIcon style={style} />;
    case LanguageUse.Vernacular:
      return <MessagesSquareIcon style={style} />;
    case LanguageUse.Heritage:
      return <TreeDeciduousIcon style={style} />;
    case LanguageUse.Liturgical:
      return <FlameIcon style={style} />;
    case LanguageUse.Archival:
      return <ArchiveIcon style={style} />;
    case LanguageUse.Constructed:
      return <PencilRulerIcon style={style} />;
    case LanguageUse.Undetermined:
      return <CircleQuestionMarkIcon style={style} />;
    default:
      enforceExhaustiveSwitch(use);
  }
};

export default LanguageUseIcon;
