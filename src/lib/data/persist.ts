/** Asks the browser not to delete our data when the device runs low on space. */
export async function isStoragePersistent(): Promise<boolean> {
  return (await navigator.storage?.persisted?.()) ?? false;
}

export async function requestPersistentStorage(): Promise<boolean> {
  return (await navigator.storage?.persist?.()) ?? false;
}

/** Asks once, quietly, if the data is not kept yet. Errors are ignored: it is only a wish. */
export async function keepStorage(): Promise<void> {
  try {
    if (!(await isStoragePersistent())) await requestPersistentStorage();
  } catch {
    // Some browsers do not offer it.
  }
}
