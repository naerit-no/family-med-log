# Release checks

Run npm run check, npm test and npm run build. Tests use synthetic data and do not call a microphone, identity provider or external database.

| Check | Expected result |
| --- | --- |
| Choose a person and enter only a drug name | Entry is saved with device time and no invented amount |
| Enter just a number | A paired quantity and unit are requested |
| Say or type a short speech phrase | Person and medicine are visible before a separate Save action |
| Try an uncertain drug alias | No silent name correction |
| Repeat same person and drug in same minute | Duplicate blocked |
| Edit an old entry | The row is updated and the timestamp stays unless changed |
| Select Turkish, Norsk bokmål, English and dark mode | Labels, date and theme update and persist |
| Remove a person with entries | Removal refused |
| Open Android widget | Buttons open new entry, voice and history without displaying names |
| Go offline | Android local history remains local. Private web drafts are visibly pending |
| Two accounts with permission | Verify invitation, matching records, conflict, unpair and denied access |

Physical Android microphone, widget layout, avatar picker, offline restart, actual two-phone sync and GitHub-hosted CI require target-environment testing. Treat the same-minute check only as a duplicate entry warning.
