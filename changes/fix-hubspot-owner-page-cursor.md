### Changed — may break callers

- **The first sync after this upgrade reads every contact and company of the account once,** to keep only yours. On a
  large account it may stop at the request budget and need `sync` again a few times. A change of owner in the middle
  of such a read starts it over, so none of the new owner's contacts is left out.
