// TODO: Students must implement CRUD for Book here, similar to Item.
// Example: GET (get book by id), PATCH (update), DELETE (remove)

// import necessary modules and setup as in Item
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

export async function GET(req, { params }) {
  // TODO: Implement get book by id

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

    const book = await db.collection("books").findOne({
      _id: new ObjectId(params.id),
    });

    if (!book) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    // Normal users cannot see deleted books
    if (user.role !== "ADMIN" && book.status !== "ACTIVE") {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(book, {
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

export async function PATCH(req, { params }) {
  // TODO: Implement update book by id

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

    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(params.id) },
      {
        $set: {
          title: data.title,
          author: data.author,
          quantity: data.quantity,
          location: data.location,
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Book updated successfully" },
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function DELETE(req, { params }) {
  // TODO: Implement delete book by id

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

    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(params.id) },
      {
        $set: { status: "DELETED" }, // Soft delete
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Book not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Book deleted (soft delete)" },
      { status: 200, headers: corsHeaders }
    );

  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}