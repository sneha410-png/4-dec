/*
# Add Unit/Language to Assignments and New Problems

1. Schema Changes
   - Add `unit` and `language` columns to `problem_assignments` table
   - These fields will filter assignments by student's current unit

2. New Problems
   - Add 10 new coding problems with varying difficulty levels
   - 4 Easy problems
   - 3 Medium problems
   - 3 Hard problems

3. Purpose
   - Ensure assigned problems only appear in the unit they were assigned to
   - Expand the problem bank with diverse coding challenges
*/

-- Add unit and language to problem_assignments
ALTER TABLE problem_assignments
ADD COLUMN unit integer,
ADD COLUMN language text;

-- Insert 10 new coding problems

-- Easy Problems (4)
INSERT INTO code_problems (
  problem_number, title, difficulty, category, description, 
  input_format, output_format, constraints, test_cases,
  solution_template_c, solution_template_cpp, solution_template_java
) VALUES
(
  31,
  'Count Vowels in String',
  'Easy',
  'String Manipulation',
  'Write a program to count the number of vowels (a, e, i, o, u) in a given string. The comparison should be case-insensitive.',
  'A single line containing a string (length ≤ 1000)',
  'A single integer representing the count of vowels',
  '1 ≤ string length ≤ 1000',
  '[
    {"input": "Hello World", "output": "3"},
    {"input": "Programming", "output": "3"},
    {"input": "AEIOU", "output": "5"},
    {"input": "xyz", "output": "0"}
  ]'::jsonb,
  '#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char str[1001];
    fgets(str, 1001, stdin);
    // Your code here
    return 0;
}',
  '#include <iostream>
#include <string>
using namespace std;

int main() {
    string str;
    getline(cin, str);
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str = sc.nextLine();
        // Your code here
    }
}'
),
(
  32,
  'Sum of Digits',
  'Easy',
  'Mathematics',
  'Given a positive integer, find the sum of its digits.',
  'A single positive integer N (1 ≤ N ≤ 10^9)',
  'A single integer representing the sum of digits',
  '1 ≤ N ≤ 10^9',
  '[
    {"input": "123", "output": "6"},
    {"input": "9876", "output": "30"},
    {"input": "1000", "output": "1"},
    {"input": "555", "output": "15"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    // Your code here
    return 0;
}',
  '#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // Your code here
    }
}'
),
(
  33,
  'String Reversal',
  'Easy',
  'String Manipulation',
  'Write a program to reverse a given string.',
  'A single line containing a string (length ≤ 1000)',
  'The reversed string',
  '1 ≤ string length ≤ 1000',
  '[
    {"input": "hello", "output": "olleh"},
    {"input": "world", "output": "dlrow"},
    {"input": "12345", "output": "54321"},
    {"input": "a", "output": "a"}
  ]'::jsonb,
  '#include <stdio.h>
#include <string.h>

int main() {
    char str[1001];
    fgets(str, 1001, stdin);
    // Your code here
    return 0;
}',
  '#include <iostream>
#include <string>
using namespace std;

int main() {
    string str;
    getline(cin, str);
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str = sc.nextLine();
        // Your code here
    }
}'
),
(
  34,
  'Array Maximum Element',
  'Easy',
  'Arrays',
  'Given an array of integers, find and print the maximum element.',
  'First line: N (number of elements)\nSecond line: N space-separated integers',
  'A single integer representing the maximum element',
  '1 ≤ N ≤ 1000, -10^9 ≤ array elements ≤ 10^9',
  '[
    {"input": "5\n1 5 3 9 2", "output": "9"},
    {"input": "4\n-5 -2 -8 -1", "output": "-1"},
    {"input": "3\n100 200 150", "output": "200"},
    {"input": "1\n42", "output": "42"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[n];
    for(int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    // Your code here
    return 0;
}',
  '#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    for(int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for(int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        // Your code here
    }
}'
),

-- Medium Problems (3)
(
  35,
  'Binary Search Implementation',
  'Medium',
  'Searching',
  'Implement binary search on a sorted array. Given a sorted array and a target value, return the index of the target if found, otherwise return -1.',
  'First line: N (number of elements)\nSecond line: N space-separated sorted integers\nThird line: Target value to search',
  'Index of target (0-based) or -1 if not found',
  '1 ≤ N ≤ 10^5, -10^9 ≤ array elements ≤ 10^9',
  '[
    {"input": "5\n1 3 5 7 9\n5", "output": "2"},
    {"input": "6\n2 4 6 8 10 12\n8", "output": "3"},
    {"input": "4\n1 2 3 4\n5", "output": "-1"},
    {"input": "3\n10 20 30\n10", "output": "0"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n, target;
    scanf("%d", &n);
    int arr[n];
    for(int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    scanf("%d", &target);
    // Your code here
    return 0;
}',
  '#include <iostream>
using namespace std;

int main() {
    int n, target;
    cin >> n;
    int arr[n];
    for(int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    cin >> target;
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for(int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        // Your code here
    }
}'
),
(
  36,
  'Palindrome Checker',
  'Medium',
  'String Manipulation',
  'Check if a given string is a palindrome. A palindrome reads the same forwards and backwards. Ignore spaces and case.',
  'A single line containing a string (length ≤ 1000)',
  'Print "YES" if palindrome, "NO" otherwise',
  '1 ≤ string length ≤ 1000',
  '[
    {"input": "racecar", "output": "YES"},
    {"input": "hello", "output": "NO"},
    {"input": "A man a plan a canal Panama", "output": "YES"},
    {"input": "Madam", "output": "YES"}
  ]'::jsonb,
  '#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char str[1001];
    fgets(str, 1001, stdin);
    // Your code here
    return 0;
}',
  '#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string str;
    getline(cin, str);
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str = sc.nextLine();
        // Your code here
    }
}'
),
(
  37,
  'Count Frequency of Elements',
  'Medium',
  'Arrays',
  'Given an array of integers, count the frequency of each unique element and print them in ascending order of the element value.',
  'First line: N (number of elements)\nSecond line: N space-separated integers',
  'Multiple lines, each containing "element frequency" in ascending order of element',
  '1 ≤ N ≤ 1000, 1 ≤ array elements ≤ 100',
  '[
    {"input": "6\n1 2 2 3 3 3", "output": "1 1\n2 2\n3 3"},
    {"input": "5\n5 5 5 5 5", "output": "5 5"},
    {"input": "4\n4 3 2 1", "output": "1 1\n2 1\n3 1\n4 1"},
    {"input": "7\n1 1 2 2 3 3 3", "output": "1 2\n2 2\n3 3"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[n];
    for(int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    // Your code here
    return 0;
}',
  '#include <iostream>
#include <map>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    for(int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for(int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        // Your code here
    }
}'
),

-- Hard Problems (3)
(
  38,
  'Longest Common Subsequence',
  'Hard',
  'Dynamic Programming',
  'Given two strings, find the length of their longest common subsequence (LCS). A subsequence is a sequence that appears in the same relative order but not necessarily contiguous.',
  'Two lines, each containing a string (length ≤ 100)',
  'A single integer representing the length of LCS',
  '1 ≤ string length ≤ 100',
  '[
    {"input": "ABCD\nABED", "output": "3"},
    {"input": "AGGTAB\nGXTXAYB", "output": "4"},
    {"input": "ABC\nDEF", "output": "0"},
    {"input": "HELLO\nHELLO", "output": "5"}
  ]'::jsonb,
  '#include <stdio.h>
#include <string.h>

int main() {
    char str1[101], str2[101];
    scanf("%s", str1);
    scanf("%s", str2);
    // Your code here
    return 0;
}',
  '#include <iostream>
#include <string>
using namespace std;

int main() {
    string str1, str2;
    cin >> str1 >> str2;
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String str1 = sc.next();
        String str2 = sc.next();
        // Your code here
    }
}'
),
(
  39,
  'N-Queens Problem',
  'Hard',
  'Backtracking',
  'Given an integer N, find the number of distinct solutions to the N-Queens problem. The N-Queens problem is to place N chess queens on an N×N chessboard so that no two queens threaten each other.',
  'A single integer N (1 ≤ N ≤ 10)',
  'Number of distinct solutions',
  '1 ≤ N ≤ 10',
  '[
    {"input": "4", "output": "2"},
    {"input": "1", "output": "1"},
    {"input": "8", "output": "92"},
    {"input": "5", "output": "10"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    // Your code here
    return 0;
}',
  '#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // Your code here
    }
}'
),
(
  40,
  'Matrix Chain Multiplication',
  'Hard',
  'Dynamic Programming',
  'Given dimensions of N matrices, find the minimum number of scalar multiplications needed to multiply the chain of matrices. The dimensions are given as an array where the ith matrix has dimensions arr[i-1] x arr[i].',
  'First line: N (number of matrices)\nSecond line: N+1 space-separated integers representing dimensions',
  'Minimum number of multiplications needed',
  '2 ≤ N ≤ 100, 1 ≤ dimensions ≤ 1000',
  '[
    {"input": "3\n10 20 30 40", "output": "18000"},
    {"input": "4\n40 20 30 10 30", "output": "26000"},
    {"input": "2\n10 20 30", "output": "6000"},
    {"input": "5\n5 10 3 12 5 50", "output": "2010"}
  ]'::jsonb,
  '#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[n+1];
    for(int i = 0; i <= n; i++) {
        scanf("%d", &arr[i]);
    }
    // Your code here
    return 0;
}',
  '#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n+1];
    for(int i = 0; i <= n; i++) {
        cin >> arr[i];
    }
    // Your code here
    return 0;
}',
  'import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n+1];
        for(int i = 0; i <= n; i++) {
            arr[i] = sc.nextInt();
        }
        // Your code here
    }
}'
);
