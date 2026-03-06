// TODO: Students must implement CRUD for Book here, similar to Item.
// Example: GET (list all books), POST (create book)

// import necessary modules and setup as in Item
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { requireAuth, requireAdmin } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function OPTIONS(req) {
  // ...existing code for CORS (see Item)
  return new Response(null, {
    status: 200,
    headers: corsHeaders,
  });
}

export async function GET(req) {
  // TODO: Implement list all books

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

    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title");
    const author = searchParams.get("author");

    let filter = {};

    // Normal users cannot see deleted books
    if (user.role !== "ADMIN") {
      filter.status = "ACTIVE";
    }

    if (title) {
      filter.title = { $regex: title, $options: "i" };
    }

    if (author) {
      filter.author = { $regex: author, $options: "i" };
    }

    const books = await db.collection("books").find(filter).toArray();

    return NextResponse.json(books, {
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
  // TODO: Implement create a new book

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

    const newBook = {
      title: data.title,
      author: data.author,
      quantity: data.quantity,
      location: data.location,
      status: "ACTIVE",
    };

    const result = await db.collection("books").insertOne(newBook);

    return NextResponse.json(
      {
        message: "Book created successfully",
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