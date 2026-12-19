# StillValid contributor guide

Conflicting schedule notices leave students guessing which room and time still apply.

## Implementation plan

Keep original notices alongside reviewed fields. Resolve by source authority and issued time. Block conflicting top claims and cancelled events from calendar export. Test the resolver separately from the offline browser UI.

Keep fixtures synthetic. Record behavior changes with a regression test. Keep data and credentials outside Git. Run the documented checks before release. Keep one concern per commit.
