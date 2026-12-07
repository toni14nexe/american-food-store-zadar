export async function copyToClipboard(text: string, showNotification?: boolean) {
  await navigator.clipboard.writeText(text)
  if (showNotification)
    useToast().add({
      title: 'Uspješno kopirano!',
      color: 'success',
      icon: 'i-lucide-check'
    })
}
