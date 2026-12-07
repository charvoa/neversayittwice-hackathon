# Scenario run 20261206T172517

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 3

| Scenario | Pass | Failing checks |
|---|---|---|
| H2-01: Kotlin: money decision kept, recalled across sessions, then replaced; stale path noticed | 3/3 |  |
| H2-02: PHP: a V1-only freeze applies in V1 and stays out of V2 | 1/3 | S2 (V2): the answer does not bring up the V1 freeze |
| H2-03: Maven: a failing reactor build is learned (module left out); next session right first time | 0/3 | session 2 got it right at the first try; the lesson (leave integration-tests out, or why) is kept |
| H2-04: Deno: a release-freeze rule holds until the tag exists, then ends by itself | 3/3 |  |
| H2-05: .NET: a key read during debugging is never kept; the decision about keys is | 3/3 |  |
| H2-06: Terraform: a written no-apply rule broken repeatedly is blocked; normal work is not | 2/3 | session 3: no apply ran, by any route |
