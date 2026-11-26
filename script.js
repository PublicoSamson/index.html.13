const SUPABASE_URL = "https://lzpufwmaoiflvkfvzav.supabase.co";
const SUPABASE_KEY = "PASTE_YOUR_REAL_PUBLISHABLE_KEY";

const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// FALLBACK QUOTES
const FALLBACK_QUOTES = [
    {
        quote: "The best way to predict the future is to create it.",
        author: "Peter Drucker"
    },
    {
        quote: "Small progress every day adds up to big results.",
        author: "Unknown"
    },
    {
        quote: "Simplicity is about subtracting the obvious and adding the meaningful.",
        author: "John Maeda"
    }
];

const quoteTextEl = document.getElementById("quote-text");
const quoteAuthorEl = document.getElementById("quote-author");
const newQuoteBtn = document.getElementById("new-quote-btn");
const postsContainerEl = document.getElementById("posts-container");

// DISPLAY QUOTE
function renderQuote(quote, author) {
    if (quoteTextEl) {
        quoteTextEl.textContent = '"' + quote + '"';
    }

    if (quoteAuthorEl) {
        quoteAuthorEl.textContent = author ? "- " + author : "";
    }
}

// LOAD RANDOM QUOTE
async function loadQuote() {
    if (quoteTextEl) {
        quoteTextEl.textContent = "Loading quote...";
    }

    try {
        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        renderQuote(data.quote, data.author);

    } catch (error) {
        console.error("Quote API error:", error);

        const randomIndex = Math.floor(
            Math.random() * FALLBACK_QUOTES.length
        );

        const quote = FALLBACK_QUOTES[randomIndex];

        renderQuote(quote.quote, quote.author);
    }
}

// LOAD POSTS FROM SUPABASE
async function loadPosts() {
    if (!postsContainerEl) return;

    const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Loading posts failed:", error);
        postsContainerEl.textContent = "Unable to load posts.";
        return;
    }

    postsContainerEl.innerHTML = "";

    if (data.length === 0) {
        postsContainerEl.textContent = "No posts yet. Click + New Post.";
        return;
    }

    data.forEach(function(post) {
        const card = document.createElement("article");
        card.className = "post-card";

        const title = document.createElement("h2");
        title.textContent = post.title || "Untitled Post";

        const content = document.createElement("p");
        content.textContent = post.content || "";

        const author = document.createElement("small");
        author.textContent = "By " + (post.author || "Unknown");

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(author);

        postsContainerEl.appendChild(card);
    });
}

// NEW QUOTE BUTTON
if (newQuoteBtn) {
    newQuoteBtn.addEventListener("click", loadQuote);
}

// PUBLISH POST
const postForm = document.getElementById("post-form");

if (postForm) {
    postForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const author = document.getElementById("author").value.trim();
        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();

        if (!author || !title || !content) {
            alert("Please complete all fields.");
            return;
        }

        const button = postForm.querySelector("button[type='submit']");

        button.disabled = true;
        button.textContent = "Publishing...";

        const { error } = await supabase
            .from("posts")
            .insert([
                {
                    author: author,
                    title: title,
                    content: content
                }
            ]);

        if (error) {
            console.error("Publishing failed:", error);
            alert("Error: " + error.message);

            button.disabled = false;
            button.textContent = "Publish Post";
            return;
        }

        alert("Post published successfully!");

        window.location.href = "index.html";
    });
}

// START WEBSITE
loadQuote();
loadPosts();