// Runs a notification that must never break the action it follows: a failure is
// logged and reported as false instead of thrown.
export async function tryNotify(send: () => Promise<void>): Promise<boolean> {
  try {
    await send();
    return true;
  } catch (error) {
    console.error("Contact notification failed", error);
    return false;
  }
}
