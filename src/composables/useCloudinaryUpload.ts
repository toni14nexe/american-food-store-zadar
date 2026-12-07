/** Uploads a file straight from the browser to Cloudinary (unsigned preset). */
export function useCloudinaryUpload() {
  const config = useRuntimeConfig()

  async function upload(file: File | Blob, resourceType: 'image' | 'video' = 'image', folder?: string) {
    const formData = new FormData()
    formData.append('file', file)
    if (folder) formData.append('folder', folder)
    formData.append('upload_preset', config.public.cloudinaryPreset as string)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${config.public.cloudinaryCloudName}/${resourceType}/upload`,
      { method: 'POST', body: formData }
    )
    if (!response.ok) throw new Error(`Cloudinary upload failed (${response.status})`)
    const data = await response.json()
    return data.secure_url as string
  }

  return { upload }
}
