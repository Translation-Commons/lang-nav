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
  const Icon = getLanguageUseIcon(use);

  return <Icon style={style} aria-label={ariaLabel} />;
};

const getLanguageUseIcon = (use: LanguageUse) => {
  switch (use) {
    case LanguageUse.Standard:
      return GraduationCapIcon;
    case LanguageUse.Institutional:
      return LandmarkIcon;
    case LanguageUse.Vernacular:
      return MessagesSquareIcon;
    case LanguageUse.Heritage:
      return TreeDeciduousIcon;
    case LanguageUse.Liturgical:
      return FlameIcon;
    case LanguageUse.Archival:
      return ArchiveIcon;
    case LanguageUse.Constructed:
      return PencilRulerIcon;
    case LanguageUse.Undetermined:
      return CircleQuestionMarkIcon;
    default:
      enforceExhaustiveSwitch(use);
  }
};

export default LanguageUseIcon;
