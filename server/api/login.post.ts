export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { email, password } = body || {}

    if (!email || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'กรุณากรอกอีเมลและรหัสผ่าน'
      })
    }

    return {
      success: true,
      message: 'Login endpoint ready'
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.statusMessage || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
    })
  }
})
