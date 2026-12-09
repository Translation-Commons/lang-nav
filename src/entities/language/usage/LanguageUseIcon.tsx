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

import { getLanguageUseColor, getLanguageUseLabel } from '@strings/LanguageUseStrings';

import LanguageUse from './LanguageUse';

type Props = {
  use: LanguageUse;
  colored?: boolean;
};

const LanguageUseIcon = ({ use = LanguageUse.Undetermined, colored }: Props) => {
  const style = colored ? { color: `var(--${getLanguageUseColor(use)})` } : undefined;
  const ariaLabel = getLanguageUseLabel(use);

  switch (use) {
    case LanguageUse.Standard:
      return <GraduationCapIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Institutional:
      return <LandmarkIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Vernacular:
      return <MessagesSquareIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Heritage:
      return <TreeDeciduousIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Liturgical:
      return <FlameIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Archival:
      return <ArchiveIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Constructed:
      return <PencilRulerIcon style={style} aria-label={ariaLabel} />;
    case LanguageUse.Undetermined:
      return <CircleQuestionMarkIcon style={style} aria-label={ariaLabel} />;
    default:
      enforceExhaustiveSwitch(use);
  }
};

export default LanguageUseIcon;
