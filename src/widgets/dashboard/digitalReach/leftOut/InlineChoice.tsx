import { ChevronDownIcon } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu';

type Props<T> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  display?: string;
};

function InlineChoice<T extends string | number>({
  label,
  value,
  options,
  onChange,
  display,
}: Props<T>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        data-slot="story-button"
        className="inline-flex cursor-pointer items-baseline gap-1 border-b-2 border-dashed border-muted-foreground/50 font-semibold transition-colors hover:border-foreground data-popup-open:border-foreground"
      >
        {display ?? options.find((o) => o.value === value)?.label}
        <ChevronDownIcon className="size-5 self-center text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-auto min-w-44">
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as T)}>
          {options.map((o) => (
            <DropdownMenuRadioItem
              key={o.value}
              value={o.value}
              closeOnClick
              className="cursor-pointer"
            >
              {o.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default InlineChoice;
