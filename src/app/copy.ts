/** Copies the text of a read-only field. If the browser refuses, the text stays selected and the result is false. */
export async function copyField(field: HTMLTextAreaElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(field.value);
    return true;
  } catch {
    // Not available on plain HTTP in the home network.
    field.focus();
    field.select();
    return document.execCommand('copy');
  }
}
