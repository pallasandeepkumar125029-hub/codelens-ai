export const MAX_CODE_LENGTH = 8000;

export const LANGUAGES = [
  "Auto-Detect",
  "Python",
  "C++",
  "JavaScript",
  "Java",
  "SQL",
];

export const REVIEW_MODES = [
  {
    id: "bugs",
    label: "Find Bugs & Edge Cases",
    accent: "#D94E5A",
    tileTitle: "Bug Detection",
    description: "Catch logic and edge-case bugs",
  },
  {
    id: "complexity",
    label: "Optimize Complexity",
    accent: "#3FA3B5",
    tileTitle: "Performance & Complexity",
    description: "Optimize speed and Big-O efficiency",
  },
  {
    id: "security",
    label: "Security & Best Practices",
    accent: "#5C6BC0",
    tileTitle: "Security Analysis",
    description: "Spot injection and input risks",
  },
  {
    id: "explain",
    label: "Explain Line-by-Line",
    accent: "#C24B8A",
    tileTitle: "Refactored Code",
    description: "Get clean, production-ready code",
  },
];

export const QUICK_SAMPLES = [
  {
    id: "buggy-python-loop",
    title: "Buggy Python Loop",
    subtitle: "Off-by-one & zero-division bug",
    language: "Python",
    recommendedMode: "Find Bugs & Edge Cases",
    code: `def calculate_window_averages(scores, window_size):
    """Return averages for each sliding window in scores."""
    averages = []
    # Bug 1: off-by-one range causes IndexError on the last iteration
    # Bug 2: window_size <= 0 causes ZeroDivisionError
    for i in range(len(scores) - window_size + 2):
        window = scores[i : i + window_size]
        total = 0
        for val in window:
            total += val
        averages.append(total / window_size)
    return averages


print(calculate_window_averages([85, 90, 78, 92], 2))
print(calculate_window_averages([], 0))`,
  },
  {
    id: "slow-cpp-array",
    title: "Slow C++ Array",
    subtitle: "O(n²) nested loop → O(n)",
    language: "C++",
    recommendedMode: "Optimize Complexity",
    code: `#include <iostream>
#include <vector>

// Finds if any two distinct elements sum to target using O(n^2) brute force
bool hasPairWithSum(const std::vector<int>& nums, int target) {
    for (size_t i = 0; i < nums.size(); ++i) {
        for (size_t j = i + 1; j < nums.size(); ++j) {
            if (nums[i] + nums[j] == target) {
                return true;
            }
        }
    }
    return false;
}

int main() {
    std::vector<int> data = {10, 15, 3, 7, 22, 4};
    std::cout << (hasPairWithSum(data, 17) ? "Found" : "Not Found") << std::endl;
    return 0;
}`,
  },
  {
    id: "vulnerable-sql-query",
    title: "Vulnerable SQL Query",
    subtitle: "String concatenation SQL injection",
    language: "SQL",
    recommendedMode: "Security & Best Practices",
    code: `-- Unsafe dynamic query construction (Python / Backend handler + SQL)
-- Attackers can pass: username = "admin' OR '1'='1' --"
--
-- Python caller:
--   query = f"SELECT id, username, role, password_hash FROM users WHERE username = '{username}' AND password = '{password}'"
--   cursor.execute(query)

SELECT id, username, role, email
FROM users
WHERE username = '' + @userInput + ''
  AND status = 'active'
ORDER BY created_at DESC;`,
  },
];

