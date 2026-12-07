// StationX: sort the ticket list by HAL's triage score (Nathan 2026-12-07).
// Must give the SAME order as the server (SortHandler#sort_on_triage_score), or live updates reshuffle the list.
import { sortComparator } from '../../conversations/helpers';
import wootConstants from 'dashboard/constants/globals';

const conv = (id, score, lastActivityAt) => ({
  id,
  last_activity_at: lastActivityAt,
  custom_attributes: score === undefined ? {} : { triage_score: score },
});

const sixNewer = conv(1, 6, 900);
const sixOlder = conv(2, 6, 500);
const five = conv(3, 5, 100);
const four = conv(4, 4, 800);
const unscoredNewer = conv(5, undefined, 1000);
const unscoredOlder = { id: 6, last_activity_at: 300 }; // no custom_attributes at all

const sortIds = (list, key) =>
  [...list].sort((a, b) => sortComparator(a, b, key)).map(c => c.id);

const all = [unscoredOlder, four, sixOlder, unscoredNewer, five, sixNewer];

describe('StationX triage score sort (store comparator)', () => {
  it('highest first, ties by newest activity, unscored last', () => {
    expect(sortIds(all, 'triage_score_desc')).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('lowest first still keeps unscored last', () => {
    expect(sortIds(all, 'triage_score_asc')).toEqual([4, 3, 1, 2, 5, 6]);
  });

  it('reads a digit string as a score and junk as no score', () => {
    const list = [
      conv(10, 'high', 2000),
      conv(11, '7', 1),
      conv(12, true, 2000),
      conv(13, -1, 2000),
      conv(14, null, 2000),
      conv(15, '1e2', 2000),
      conv(16, 9.5, 1),
    ];
    // junk ties on activity, so newest id first, like the unscored
    expect(sortIds(list, 'triage_score_desc')).toEqual([
      16, 11, 15, 14, 13, 12, 10,
    ]);
  });

  it('breaks a full tie by id, newest id first, like the server', () => {
    expect(
      sortIds(
        [conv(7, 3, 50), conv(9, 3, 50), conv(8, 3, 50)],
        'triage_score_desc'
      )
    ).toEqual([9, 8, 7]);
  });

  it('is a sort key the list accepts as a saved preference', () => {
    const keys = Object.values(wootConstants.SORT_BY_TYPE);
    expect(keys).toContain('triage_score_desc');
    expect(keys).toContain('triage_score_asc');
  });
});
