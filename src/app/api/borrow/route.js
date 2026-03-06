// TODO: Students must implement Borrow Request logic here

import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { requireAuth, requireAdmin } from "@/lib/auth";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function OPTIONS(req) {
  // ...existing code for CORS (see Item)
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req) {
  // TODO: Implement list existing request

  const user = requireAuth(req);
  if (user.error) {
    return NextResponse.json(
      { message: user.error },
      { status: user.status, headers: corsHeaders }
    );
  }

  try {
    const client = await getClientPromise();
    const db = client.db("wad_final");

    let filter = {};

    // Normal USER only sees their own requests
    if (user.role !== "ADMIN") {
      filter.userId = user.id;
    }

    const requests = await db.collection("borrow_requests").find(filter).toArray();

    return NextResponse.json(requests, {
      status: 200,
      headers: corsHeaders,
    });

  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(req) {
  // TODO: Implement create a new request

  const user = requireAuth(req);
  if (user.error) {
    return NextResponse.json(
      { message: user.error },
      { status: user.status, headers: corsHeaders }
    );
  }

  try {
    const client = await getClientPromise();
    const db = client.db("wad_final");

    const data = await req.json();

    const newRequest = {
      userId: user.id,
      bookId: data.bookId,
      createdAt: new Date(),
      targetDate: new Date(data.targetDate),
      status: "INIT",
    };

    const result = await db.collection("borrow_requests").insertOne(newRequest);

    return NextResponse.json(
      {
        message: "Borrow request created",
        id: result.insertedId,
      },
      {
        status: 201,
        headers: corsHeaders,
      }
    );

  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

// TODO: Admin update borrow request status
export async function PATCH(req) {

  const admin = requireAdmin(req);
  if (admin.error) {
    return NextResponse.json(
      { message: admin.error },
      { status: admin.status, headers: corsHeaders }
    );
  }

  try {
    const client = await getClientPromise();
    const db = client.db("wad_final");

    const data = await req.json();

    const result = await db.collection("borrow_requests").updateOne(
      { _id: new ObjectId(data.requestId) },
      {
        $set: {
          status: data.status
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Request status updated" },
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}