export type OrderItem = {
  id: string
  name: string
  image?: string
  price: number
  quantity: number
  totalPrice: number
  /** Unit price before a discount code. */
  originalPrice?: number
}

export type Order = {
  id: string
  orderNumber: number
  totalPrice: number | string
  buyerFullname: string
  buyerAddress: string
  buyerPlace: string
  buyerZipCode: string
  buyerCountry: string
  buyerEmail: string
  buyerNumber?: string | null
  description?: string | null
  payment: string
  shipping: string
  discountCode?: string | null
  discountAmount?: number | string | null
  list: OrderItem[]
  createdAt: string
  deletedAt?: string | null
}

export type ProductCategory = {
  id: string
  name: string
  parentId: string | null
  image: string | null
  parent?: ProductCategory | null
  children?: ProductCategory[]
  createdAt: string
  updatedAt: string | null
  deletedAt: string | null
}

export type Product = {
  id: string
  productCategoryId: string
  name: string
  description: string | null
  price: number | string
  discountPrice: number | string | null
  anchorPrice: number | string
  sold: number
  available: boolean | null
  bestseller?: boolean
  images: string[]
  videos: string[]
  createdAt: string
  updatedAt: string | null
  deletedAt: string | null
  productCategory: ProductCategory
}

export type ProductListResponse = {
  products: Product[]
  total: number
}
