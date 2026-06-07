const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());


// REGISTER

app.post("/register", (req, res) => {

    let users = JSON.parse(
        fs.readFileSync("users.json")
    );

    users.push(req.body);

    fs.writeFileSync(
        "users.json",
        JSON.stringify(users, null, 2)
    );

    res.json({
        message: "User Registered"
    });

});


// LOGIN

app.post("/login", (req, res) => {

    let users = JSON.parse(
        fs.readFileSync("users.json")
    );

    let user = users.find(
        u =>
        u.email === req.body.email &&
        u.password === req.body.password
    );

    if(user){

        res.json({
            success: true,
            user: {
                name: user.name,
                email: user.email
            }
        });

    }else{

        res.json({
            success: false
        });

    }

});


// GET POSTS

app.get("/posts", (req, res) => {

    let posts = JSON.parse(
        fs.readFileSync("posts.json")
    );

    res.json(posts);

});


// ADD POST

app.post("/posts", (req, res) => {

    let posts = JSON.parse(
        fs.readFileSync("posts.json")
    );

    const post = req.body;
    if (post.likes === undefined) {
        post.likes = 0;
    }
    posts.push(post);

    fs.writeFileSync(
        "posts.json",
        JSON.stringify(posts, null, 2)
    );

    res.json({
        message: "Post Added"
    });

});


// DELETE POST

app.delete("/posts/:id", (req, res) => {

    let posts = JSON.parse(
        fs.readFileSync("posts.json")
    );

    posts = posts.filter(
        post =>
        post.id != req.params.id
    );

    fs.writeFileSync(
        "posts.json",
        JSON.stringify(posts, null, 2)
    );

    res.json({
        message: "Deleted"
    });

});


// UPDATE POST

app.put("/posts/:id", (req, res) => {

    let posts = JSON.parse(
        fs.readFileSync("posts.json")
    );

    const index = posts.findIndex(
        post =>
        post.id == req.params.id
    );

    if(index !== -1){

        posts[index].title =
            req.body.title;

        posts[index].category =
            req.body.category || posts[index].category;

        posts[index].content =
            req.body.content;

        fs.writeFileSync(
            "posts.json",
            JSON.stringify(posts, null, 2)
        );

        res.json({
            message: "Post Updated"
        });

    }else{

        res.status(404).json({
            message: "Post Not Found"
        });

    }

});


// LIKE POST

app.post("/posts/:id/like", (req, res) => {

    let posts = JSON.parse(
        fs.readFileSync("posts.json")
    );

    const index = posts.findIndex(
        post =>
        post.id == req.params.id
    );

    if(index !== -1){

        if (posts[index].likes === undefined) {
            posts[index].likes = 0;
        }
        posts[index].likes += 1;

        fs.writeFileSync(
            "posts.json",
            JSON.stringify(posts, null, 2)
        );

        res.json({
            success: true,
            likes: posts[index].likes
        });

    }else{

        res.status(404).json({
            message: "Post Not Found"
        });

    }

});


// GET COMMENTS OF A POST

app.get("/comments/:postId", (req, res) => {

    let comments = JSON.parse(
        fs.readFileSync("comments.json")
    );

    comments = comments.filter(
        comment =>
        comment.postId ==
        req.params.postId
    );

    res.json(comments);

});


// ADD COMMENT

app.post("/comments", (req, res) => {

    let comments = JSON.parse(
        fs.readFileSync("comments.json")
    );

    comments.push(req.body);

    fs.writeFileSync(
        "comments.json",
        JSON.stringify(comments, null, 2)
    );

    res.json({
        message: "Comment Added"
    });

});


app.listen(5000, () => {

    console.log(
        "Server Running On Port 5000"
    );

});