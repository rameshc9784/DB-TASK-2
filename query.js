// Use database
use zen_class;

// Create collections and insert sample data

// Users collection
db.users.insertMany([
    { _id: 1, name: "Arun", email: "arun@gmail.com", mentor_id: 101 },
    { _id: 2, name: "Priya", email: "priya@gmail.com", mentor_id: 102 },
    { _id: 3, name: "Kumar", email: "kumar@gmail.com", mentor_id: 101 },
    { _id: 4, name: "Ravi", email: "ravi@gmail.com", mentor_id: 103 }
]);

// Codekata collection
db.codekata.insertMany([
    { user_id: 1, problems_solved: 75 },
    { user_id: 2, problems_solved: 45 },
    { user_id: 3, problems_solved: 120 },
    { user_id: 4, problems_solved: 90 }
]);

// Attendance collection
db.attendance.insertMany([
    { user_id: 1, date: ISODate("2020-10-16"), status: "Present" },
    { user_id: 2, date: ISODate("2020-10-16"), status: "Absent" },
    { user_id: 3, date: ISODate("2020-10-20"), status: "Absent" },
    { user_id: 4, date: ISODate("2020-10-25"), status: "Present" }
]);

// Topics collection
db.topics.insertMany([
    { topic_id: 1, topic_name: "HTML", topic_date: ISODate("2020-10-05") },
    { topic_id: 2, topic_name: "CSS", topic_date: ISODate("2020-10-10") },
    { topic_id: 3, topic_name: "JavaScript", topic_date: ISODate("2020-10-20") },
    { topic_id: 4, topic_name: "React", topic_date: ISODate("2020-11-02") }
]);

// Tasks collection
db.tasks.insertMany([
    { task_id: 1, topic_id: 1, task_name: "HTML Task", task_date: ISODate("2020-10-06") },
    { task_id: 2, topic_id: 2, task_name: "CSS Task", task_date: ISODate("2020-10-11") },
    { task_id: 3, topic_id: 3, task_name: "JS Task", task_date: ISODate("2020-10-22") },
    { task_id: 4, topic_id: 4, task_name: "React Task", task_date: ISODate("2020-11-03") }
]);

// Company drives collection
db.company_drives.insertMany([
    { drive_id: 1, company: "Google", drive_date: ISODate("2020-10-15"), students_appeared: [1, 3] },
    { drive_id: 2, company: "Amazon", drive_date: ISODate("2020-10-25"), students_appeared: [2, 4] },
    { drive_id: 3, company: "Microsoft", drive_date: ISODate("2020-11-05"), students_appeared: [1, 2] }
]);

// Mentors collection
db.mentors.insertMany([
    { mentor_id: 101, mentor_name: "John", mentee_count: 18 },
    { mentor_id: 102, mentor_name: "Mary", mentee_count: 10 },
    { mentor_id: 103, mentor_name: "Steve", mentee_count: 20 }
]);

// Task submissions collection
db.task_submissions.insertMany([
    { user_id: 1, task_id: 1, submitted: true, submitted_date: ISODate("2020-10-06") },
    { user_id: 2, task_id: 2, submitted: false, submitted_date: null },
    { user_id: 3, task_id: 3, submitted: false, submitted_date: null },
    { user_id: 4, task_id: 4, submitted: true, submitted_date: ISODate("2020-11-03") }
]);



// Queries

// 1. Find all the topics and tasks which are taught in the month of October
db.topics.find({
    topic_date: {
        $gte: ISODate("2020-10-01"),
        $lte: ISODate("2020-10-31")
    }
});

db.tasks.find({
    task_date: {
        $gte: ISODate("2020-10-01"),
        $lte: ISODate("2020-10-31")
    }
});


// 2. Find all the company drives which appeared between 15-Oct-2020 and 31-Oct-2020
db.company_drives.find({
    drive_date: {
        $gte: ISODate("2020-10-15"),
        $lte: ISODate("2020-10-31")
    }
});


// 3. Find all the company drives and students who appeared for the placement
db.company_drives.aggregate([
    {
        $lookup: {
            from: "users",
            localField: "students_appeared",
            foreignField: "_id",
            as: "appeared_students"
        }
    },
    {
        $project: {
            _id: 0,
            company: 1,
            drive_date: 1,
            "appeared_students.name": 1,
            "appeared_students.email": 1
        }
    }
]);


// 4. Find the number of problems solved by the user in codekata
db.users.aggregate([
    {
        $lookup: {
            from: "codekata",
            localField: "_id",
            foreignField: "user_id",
            as: "codekata_info"
        }
    },
    {
        $unwind: "$codekata_info"
    },
    {
        $project: {
            _id: 0,
            name: 1,
            problems_solved: "$codekata_info.problems_solved"
        }
    }
]);


// 5. Find all the mentors who have the mentee count more than 15
db.mentors.find({
    mentee_count: { $gt: 15 }
});


// 6. Find the number of users who are absent and task is not submitted between 15-Oct-2020 and 31-Oct-2020
db.attendance.aggregate([
    {
        $match: {
            status: "Absent",
            date: {
                $gte: ISODate("2020-10-15"),
                $lte: ISODate("2020-10-31")
            }
        }
    },
    {
        $lookup: {
            from: "task_submissions",
            localField: "user_id",
            foreignField: "user_id",
            as: "task_data"
        }
    },
    {
        $unwind: "$task_data"
    },
    {
        $match: {
            "task_data.submitted": false
        }
    },
    {
        $count: "absent_and_not_submitted"
    }
]);
