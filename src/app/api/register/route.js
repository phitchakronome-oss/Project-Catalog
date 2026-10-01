import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(req) {
  try {
    const { shop_name, owner_name, email, password } = await req.json();

    const result = await pool.query(
      `INSERT INTO shops (shop_name, owner_name, email, password)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [shop_name, owner_name, email, password]
    );

    return NextResponse.json({
      success: true,
      shop: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "สมัครไม่สำเร็จ" },
      { status: 500 }
    );
  }
}