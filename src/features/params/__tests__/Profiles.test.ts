import { describe, expect, it } from 'vitest';

import LangNavPageName from '@pages/LangNavPageName';

import { View } from '@features/params/PageParamTypes';
import { getDefaultParams } from '@features/params/Profiles';

import { EntityType } from '@entities/types/EntityTypes';

describe('getDefaultParams', () => {
  it('shows up to 100 results on the map', () => {
    const params = getDefaultParams(LangNavPageName.Explore, EntityType.Language, View.Map);

    expect(params.limit).toBe(100);
  });
});
