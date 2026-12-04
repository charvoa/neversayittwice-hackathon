**Their words:**
yes, delete the old .runs folders and rerun

**What I did:**
- I looked at ~/Developer/nsit-sandbox/.runs first: it is git-ignored and holds 284 timestamped eval run folders plus two others (install-check-p, spike-s3).
- I started deleting the 284 timestamped run folders only; I kept install-check-p and spike-s3 because they are not eval runs. The delete was still running when this reply ended (moved to the background after 2 minutes).

**Files changed:** none in the repo (run folders removed in the sandbox, outside the repo)

**Where it stands:** not finished: waiting for the delete to end, then I rerun J6b, Long and Secret at 3/3 and the two timing tests, then the final local commit.
