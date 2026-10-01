export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { shop_name, owner_name, email, password } = body || {}

    if (!email || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'กรุณากรอกข้อมูลให้ครบถ้วน'
      })
    }

    return {
      success: true,
      shop: {
        shop_name,
        owner_name,
        email
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.statusMessage || 'สมัครไม่สำเร็จ'
    })
  }
})
