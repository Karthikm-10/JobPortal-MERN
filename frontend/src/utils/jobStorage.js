const JOBS_STORAGE_KEY = "jobportal_jobs";

export function getSavedJobs() {
  const savedJobs = localStorage.getItem(JOBS_STORAGE_KEY);

  return savedJobs ? JSON.parse(savedJobs) : [];
}

export function saveJob(job) {
  const existingJobs = getSavedJobs();

  const updatedJobs = [job, ...existingJobs];

  localStorage.setItem(
    JOBS_STORAGE_KEY,
    JSON.stringify(updatedJobs)
  );

  return updatedJobs;
}