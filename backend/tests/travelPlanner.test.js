import request from "supertest";
import {
    connectTestDB,
    clearTestDB,
    closeTestDB
} from "./setup.js";

let app;

beforeAll(async () => {
    process.env.JWT_SECRET = "travel_planner_test_secret";
    process.env.GEMINI_API_KEY = "test_gemini_api_key";
    process.env.NODE_ENV = "test";

    await connectTestDB();

    const appModule = await import("../app.js");
    app = appModule.default;
}, 30000);

beforeEach(async () => {
    await clearTestDB();
});

afterAll(async () => {
    await closeTestDB();
}, 30000);


// USER AUTHENTICATION TESTING

describe("User Authentication API Testing", () => {

    const testUser = {
        name: "Travel Test User",
        email: "traveltest@gmail.com",
        password: "Test@123"
    };

    test("POST - Register User", async () => {
        const response = await request(app)
            .post("/api/users/register")
            .send(testUser);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.user.name).toBe(testUser.name);
        expect(response.body.user.email).toBe(testUser.email);
        expect(response.body.user.password).toBeUndefined();
    });

    test("POST - Login User", async () => {
        await request(app)
            .post("/api/users/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/users/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("POST - Login with wrong password", async () => {
        await request(app)
            .post("/api/users/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/users/login")
            .send({
                email: testUser.email,
                password: "WrongPassword"
            });

        expect(response.statusCode).toBe(401);
    });

    test("POST - Logout User", async () => {
        const response = await request(app)
            .post("/api/users/logout");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});


// USER CRUD TESTING

describe("User CRUD API Testing", () => {

    let userId;

    const newUser = {
        name: "Test User",
        email: "cruduser@gmail.com",
        password: "Test@123"
    };

    beforeEach(async () => {
        const response = await request(app)
            .post("/api/users/register")
            .send(newUser);

        userId = response.body.user._id;
    });

    test("GET - Get all users", async () => {
        const response = await request(app)
            .get("/api/users");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.users).toHaveLength(1);
    });

    test("GET - Get user by ID", async () => {
        const response = await request(app)
            .get(`/api/users/${userId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.user._id).toBe(userId);
    });

    test("PUT - Update user", async () => {
        const response = await request(app)
            .put(`/api/users/${userId}`)
            .send({
                name: "Updated Travel User"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.user.name).toBe("Updated Travel User");
    });

    test("DELETE - Delete user", async () => {
        const response = await request(app)
            .delete(`/api/users/${userId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});


// TRIP CRUD TESTING

describe("Trip CRUD API Testing", () => {

    let tripId;

    const newTrip = {
        title: "Ooty Trip",
        destination: "Ooty, Tamil Nadu",
        startDate: "2027-01-10",
        endDate: "2027-01-15",
        totalBudget: 15000,
        stops: []
    };

    test("GET - Get all trips", async () => {
        const response = await request(app)
            .get("/api/trips");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("POST - Create trip", async () => {
        const response = await request(app)
            .post("/api/trips")
            .send(newTrip);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.trip.title).toBe(newTrip.title);

        tripId = response.body.trip._id;
    });

    test("PUT - Update trip", async () => {
        const created = await request(app)
            .post("/api/trips")
            .send(newTrip);

        tripId = created.body.trip._id;

        const updatedTrip = {
            ...newTrip,
            title: "Updated Ooty Trip"
        };

        const response = await request(app)
            .put(`/api/trips/${tripId}`)
            .send(updatedTrip);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.trip.title).toBe("Updated Ooty Trip");
    });

    test("DELETE - Delete trip", async () => {
        const created = await request(app)
            .post("/api/trips")
            .send(newTrip);

        tripId = created.body.trip._id;

        const response = await request(app)
            .delete(`/api/trips/${tripId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});


// TASK CRUD TESTING

describe("Task CRUD API Testing", () => {

    let cookie;
    let taskId;

    const testUser = {
        name: "Task Test User",
        email: "taskuser@gmail.com",
        password: "Test@123"
    };

    beforeEach(async () => {
        await request(app)
            .post("/api/users/register")
            .send(testUser);

        const loginResponse = await request(app)
            .post("/api/users/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        cookie = loginResponse.headers["set-cookie"][0].split(";")[0];
    });

    test("GET - Get tasks without login", async () => {
        const response = await request(app)
            .get("/api/tasks");

        expect(response.statusCode).toBe(401);
    });

    test("POST - Create task", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .set("Cookie", cookie)
            .send({
                title: "Book hotel",
                description: "Book hotel for Ooty trip",
                priority: "High"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.task.title).toBe("Book hotel");

        taskId = response.body.task._id;
    });

    test("GET - Get tasks after login", async () => {
        await request(app)
            .post("/api/tasks")
            .set("Cookie", cookie)
            .send({
                title: "Prepare travel bag"
            });

        const response = await request(app)
            .get("/api/tasks")
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("PUT - Update task", async () => {
        const created = await request(app)
            .post("/api/tasks")
            .set("Cookie", cookie)
            .send({
                title: "Book train ticket"
            });

        taskId = created.body.task._id;

        const response = await request(app)
            .put(`/api/tasks/${taskId}`)
            .set("Cookie", cookie)
            .send({
                status: "Completed"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.task.status).toBe("Completed");
    });

    test("DELETE - Delete task", async () => {
        const created = await request(app)
            .post("/api/tasks")
            .set("Cookie", cookie)
            .send({
                title: "Pack luggage"
            });

        taskId = created.body.task._id;

        const response = await request(app)
            .delete(`/api/tasks/${taskId}`)
            .set("Cookie", cookie);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});


// EXPENSE CRUD TESTING

describe("Expense CRUD API Testing", () => {

    let tripId;
    let expenseId;

    const newExpense = {
        title: "Hotel Booking",
        category: "Hotel",
        amount: 2500,
        date: "2027-01-10",
        notes: "First day hotel"
    };

    beforeEach(async () => {
        const tripResponse = await request(app)
            .post("/api/trips")
            .send({
                title: "Expense Test Trip",
                destination: "Ooty",
                startDate: "2027-01-10",
                endDate: "2027-01-15",
                totalBudget: 15000,
                stops: []
            });

        tripId = tripResponse.body.trip._id;
    });

    test("GET - Get all expenses", async () => {
        const response = await request(app)
            .get("/api/expenses");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test("POST - Create expense", async () => {
        const response = await request(app)
            .post("/api/expenses")
            .send({
                ...newExpense,
                trip: tripId
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.expense.title).toBe(newExpense.title);
    });

    test("GET - Get expense by ID", async () => {
        const created = await request(app)
            .post("/api/expenses")
            .send({
                ...newExpense,
                trip: tripId
            });

        expenseId = created.body.expense._id;

        const response = await request(app)
            .get(`/api/expenses/${expenseId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.expense._id).toBe(expenseId);
    });

    test("PUT - Update expense", async () => {
        const created = await request(app)
            .post("/api/expenses")
            .send({
                ...newExpense,
                trip: tripId
            });

        expenseId = created.body.expense._id;

        const response = await request(app)
            .put(`/api/expenses/${expenseId}`)
            .send({
                amount: 3000
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.expense.amount).toBe(3000);
    });

    test("DELETE - Delete expense", async () => {
        const created = await request(app)
            .post("/api/expenses")
            .send({
                ...newExpense,
                trip: tripId
            });

        expenseId = created.body.expense._id;

        const response = await request(app)
            .delete(`/api/expenses/${expenseId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});