export default defineEventHandler(async () => {
  try {
    return [
      { id: 1, name: 'Sample Product 1' },
      { id: 2, name: 'Sample Product 2' }
    ]
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      statusMessage: 'โหลดสินค้าไม่สำเร็จ'
    })
  }
})
