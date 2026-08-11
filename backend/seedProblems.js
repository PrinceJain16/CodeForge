require('dotenv').config({ path: './.env' }); // Adjust path if your .env is elsewhere
const mysql = require('mysql2/promise');

const problemsData = [
    {
        title: "Valid Parentheses",
        description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.

### Input Format
- A single line containing the string s.

### Output Format
- Print true if the string is valid, otherwise print false (all lowercase).`,
        difficulty: "Easy",
        constraints: "1 <= s.length <= 10^4\ns consists of parentheses only ()[]{}",
        testCases: [
            { input: "()", expected_output: "true", is_sample: true },
            { input: "()[]{}", expected_output: "true", is_sample: true },
            { input: "(]", expected_output: "false", is_sample: true },
            { input: "([)]", expected_output: "false", is_sample: false },
            { input: "{[]}", expected_output: "true", is_sample: false }
        ]
    },
    {
        title: "Binary Search",
        description: `Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then print its index. Otherwise, print -1.

You must write an algorithm with O(log n) runtime complexity.

### Input Format
- The first line contains an integer n (size of the array).
- The second line contains n space-separated sorted integers.
- The third line contains the integer target.

### Output Format
- Print a single integer representing the zero-based index of target, or -1 if not found.`,
        difficulty: "Easy",
        constraints: "1 <= n <= 10^4\n-10^4 < nums[i], target < 10^4\nAll integers in nums are unique.",
        testCases: [
            { input: "6\n-1 0 3 5 9 12\n9", expected_output: "4", is_sample: true },
            { input: "6\n-1 0 3 5 9 12\n2", expected_output: "-1", is_sample: true },
            { input: "1\n5\n5", expected_output: "0", is_sample: false },
            { input: "2\n2 5\n0", expected_output: "-1", is_sample: false }
        ]
    },
    {
        title: "Valid Anagram",
        description: `Given two strings s and t, print true if t is an anagram of s, and false otherwise.

### Input Format
- The first line contains string s.
- The second line contains string t.

### Output Format
- Print true or false (all lowercase).`,
        difficulty: "Easy",
        constraints: "1 <= s.length, t.length <= 5 * 10^4\ns and t consist of lowercase English letters.",
        testCases: [
            { input: "anagram\nnagaram", expected_output: "true", is_sample: true },
            { input: "rat\ncar", expected_output: "false", is_sample: true },
            { input: "a\na", expected_output: "true", is_sample: false },
            { input: "ab\na", expected_output: "false", is_sample: false }
        ]
    },
    {
        title: "Product of Array Except Self",
        description: `Given an integer array nums, print an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].

The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.
You must write an algorithm that runs in O(n) time and without using the division operation.

### Input Format
- The first line contains an integer n.
- The second line contains n space-separated integers.

### Output Format
- Print n space-separated integers representing the answer array.`,
        difficulty: "Medium",
        constraints: "2 <= n <= 10^5\n-30 <= nums[i] <= 30",
        testCases: [
            { input: "4\n1 2 3 4", expected_output: "24 12 8 6", is_sample: true },
            { input: "5\n-1 1 0 -3 3", expected_output: "0 0 9 0 0", is_sample: true },
            { input: "2\n10 10", expected_output: "10 10", is_sample: false },
            { input: "3\n0 0 0", expected_output: "0 0 0", is_sample: false }
        ]
    },
    {
        title: "Container With Most Water",
        description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are at index i and height[i].

Find two lines that together with the x-axis form a container, such that the container contains the most water. Print the maximum amount of water a container can store.

### Input Format
- The first line contains an integer n.
- The second line contains n space-separated integers representing heights.

### Output Format
- Print a single integer representing the maximum area.`,
        difficulty: "Medium",
        constraints: "2 <= n <= 10^5\n0 <= height[i] <= 10^4",
        testCases: [
            { input: "9\n1 8 6 2 5 4 8 3 7", expected_output: "49", is_sample: true },
            { input: "2\n1 1", expected_output: "1", is_sample: true },
            { input: "5\n4 3 2 1 4", expected_output: "16", is_sample: false },
            { input: "4\n1 2 1 1", expected_output: "3", is_sample: false }
        ]
    },
    {
        title: "Best Time to Buy and Sell Stock",
        description: `You are given an array prices where prices[i] is the price of a given stock on the ith day.

You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.

Print the maximum profit you can achieve from this transaction. If you cannot achieve any profit, print 0.

### Input Format
- The first line contains an integer n.
- The second line contains n space-separated integers representing prices.

### Output Format
- Print a single integer representing the maximum profit.`,
        difficulty: "Easy",
        constraints: "1 <= n <= 10^5\n0 <= prices[i] <= 10^4",
        testCases: [
            { input: "6\n7 1 5 3 6 4", expected_output: "5", is_sample: true },
            { input: "5\n7 6 4 3 1", expected_output: "0", is_sample: true },
            { input: "2\n2 4", expected_output: "2", is_sample: false },
            { input: "4\n3 3 3 3", expected_output: "0", is_sample: false }
        ]
    },
    {
        title: "Longest Substring Without Repeating Characters",
        description: `Given a string s, find the length of the longest substring without repeating characters.

### Input Format
- A single line containing the string s. (Note: string may be empty or contain spaces/characters).

### Output Format
- Print a single integer representing the length of the longest substring.`,
        difficulty: "Medium",
        constraints: "0 <= s.length <= 5 * 10^4",
        testCases: [
            { input: "abcabcbb", expected_output: "3", is_sample: true },
            { input: "bbbbb", expected_output: "1", is_sample: true },
            { input: "pwwkew", expected_output: "3", is_sample: false },
            { input: "au", expected_output: "2", is_sample: false }
        ]
    }
];

async function seedDatabase() {
    let connection;
    try {
        // Connect directly to your Aiven database using your .env credentials
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306,
            ssl: { rejectUnauthorized: false } // Required for Aiven cloud databases
        });

        console.log("Connected to the database. Starting seed process...");

        for (const prob of problemsData) {
            // 1. Insert the problem
            const [probResult] = await connection.execute(
                'INSERT INTO problems (title, description, difficulty, constraints) VALUES (?, ?, ?, ?)',
                [prob.title, prob.description, prob.difficulty, prob.constraints]
            );
            
            const problemId = probResult.insertId;
            console.log(`Successfully added: "${prob.title}" (ID: ${problemId})`);

            // 2. Insert all test cases for this problem
            for (const tc of prob.testCases) {
                await connection.execute(
                    'INSERT INTO test_cases (problem_id, input, expected_output, is_sample) VALUES (?, ?, ?, ?)',
                    [problemId, tc.input, tc.expected_output, tc.is_sample]
                );
            }
            console.log(` -> Added ${prob.testCases.length} test cases.`);
        }

        console.log("🎉 Database seeding completed successfully!");

    } catch (error) {
        console.error("❌ Error seeding database:", error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

seedDatabase();