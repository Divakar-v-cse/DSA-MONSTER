import type { CodeLessonMap } from './track-code-types';

export const CODE_1: CodeLessonMap = {
  'intro-setup': {
    python: {
      syntax: 'print("text")  # no setup needed beyond installing Python',
      code: `# Setup check for Python\nprint("Setup complete!")\nprint("Time to learn Python")`,
      output: 'Setup complete!\nTime to learn Python',
      explain: [
        { line: 1, en: 'A comment starting with #. The computer ignores it; it is a note for humans.', kn: '# ನಿಂದ ಆರಂಭವಾದ ಸಾಲು ಕಾಮೆಂಟ್. ಕಂಪ್ಯೂಟರ್ ಅದನ್ನು ಓದುವುದಿಲ್ಲ; ಮನುಷ್ಯರಿಗೆ ಟಿಪ್ಪಣಿ.' },
        { line: 2, en: 'print sends the text inside the quotes to the screen.', kn: 'print ಸಾಲು ಉಲ್ಲೇಖದ ಒಳಗಿನ ಪಠ್ಯವನ್ನು ಸ್ಕ್ರೀನ್‌ಗೆ ಕಳುಹಿಸುತ್ತದೆ.' },
        { line: 3, en: 'A second print call writes the next line.', kn: 'ಎರಡನೇ print ಕರೆ ಮುಂದಿನ ಸಾಲನ್ನು ಬರೆಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python reads the file from top to bottom and skips the comment.', kn: 'Python ಫೈಲ್ ಅನ್ನು ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಓದುತ್ತದೆ ಮತ್ತು ಕಾಮೆಂಟ್ ಬಿಟ್ಟುಬಿಡುತ್ತದೆ.' },
        { en: 'Each print call runs immediately and shows its line on screen.', kn: 'ಪ್ರತಿ print ಕರೆ ತಕ್ಷಣ ಓಡಿ ತನ್ನ ಸಾಲನ್ನು ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ತೋರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change the second line to print your own goal and run it again.', kn: 'ಎರಡನೇ ಸಾಲನ್ನು ನಿಮ್ಮ ಗುರಿಯಾಗಿ ಬದಲಿಸಿ ಮತ್ತೆ ಓಡಿಸಿ.' },
    },
    c: {
      syntax: 'int main(void) { printf("text\\n"); return 0; }',
      code: `#include <stdio.h>\n\nint main(void) {\n    printf("Setup complete!\\n");\n    printf("Time to learn C\\n");\n    return 0;\n}`,
      output: 'Setup complete!\nTime to learn C',
      explain: [
        { line: 1, en: '#include <stdio.h> brings in printf so you can print.', kn: '#include <stdio.h> ಮುದ್ರಣಕ್ಕಾಗಿ printf ಅನ್ನು ತರುತ್ತದೆ.' },
        { line: 3, en: 'main is the entry point: execution always starts here.', kn: 'main ಎಂಟ್ರಿ ಪಾಯಿಂಟ್: ಕಾರ್ಯನಿರ್ವಹಣೆ ಯಾವಾಗಲೂ ಇಲ್ಲಿಂದಲೇ ಆರಂಭ.' },
        { line: 4, en: 'printf prints text; \\n moves the cursor to a new line.', kn: 'printf ಪಠ್ಯ ಮುದ್ರಿಸುತ್ತದೆ; \\n ಕರ್ಸರ್ ಅನ್ನು ಹೊಸ ಸಾಲಿಗೆ ಸರಿಸುತ್ತದೆ.' },
        { line: 6, en: 'return 0 tells the operating system the program succeeded.', kn: 'return 0 ಪ್ರೋಗ್ರಾಂ ಯಶಸ್ವಿಯಾಯಿತು ಎಂದು ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಂಗೆ ತಿಳಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The compiler turns the source into a machine-code program before it runs.', kn: 'ಓಡುವ ಮೊದಲು ಕಂಪೈಲರ್ ಸೋರ್ಸ್ ಅನ್ನು ಮೆಷಿನ್ ಕೋಡ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ.' },
        { en: 'main starts, the two printf calls run in order, then the program exits.', kn: 'main ಆರಂಭವಾಗಿ ಎರಡು printf ಕರೆಗಳು ಕ್ರಮವಾಗಿ ಓಡಿ ನಂತರ ಪ್ರೋಗ್ರಾಂ ಮುಗಿಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a third printf line with your name and run it again.', kn: 'ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ಮೂರನೇ printf ಸಾಲು ಸೇರಿಸಿ ಮತ್ತೆ ಓಡಿಸಿ.' },
    },
    cpp: {
      syntax: 'int main() { std::cout << "text" << std::endl; return 0; }',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Setup complete!" << endl;\n    cout << "Time to learn C++" << endl;\n    return 0;\n}`,
      output: 'Setup complete!\nTime to learn C++',
      explain: [
        { line: 1, en: '#include <iostream> gives you the cout output stream.', kn: '#include <iostream> cout ಔಟ್‌ಪುಟ್ ಸ್ಟ್ರೀಮ್ ನೀಡುತ್ತದೆ.' },
        { line: 2, en: 'using namespace std lets you write cout instead of std::cout.', kn: 'using namespace std ಇದರಿಂದ std::cout ಬದಲು cout ಬರೆಯಬಹುದು.' },
        { line: 4, en: 'main is where execution starts.', kn: 'ಕಾರ್ಯನಿರ್ವಹಣೆ main ನಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
        { line: 5, en: '<< sends text to cout; endl ends the line and flushes the buffer.', kn: '<< ಪಠ್ಯವನ್ನು cout ಗೆ ಕಳುಹಿಸುತ್ತದೆ; endl ಸಾಲು ಮುಗಿಸಿ ಬಫರ್ ಖಾಲಿ ಮಾಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The compiler builds an executable, then main runs each statement in order.', kn: 'ಕಂಪೈಲರ್ ಎಕ್ಸಿಕ್ಯೂಟಬಲ್ ತಯಾರಿಸುತ್ತದೆ, ನಂತರ main ಪ್ರತಿ ಸಾಲನ್ನು ಕ್ರಮವಾಗಿ ಓಡಿಸುತ್ತದೆ.' },
        { en: 'endl moves the output to a new line after each cout.', kn: 'ಪ್ರತಿ cout ನಂತರ endl ಔಟ್‌ಪುಟ್ ಅನ್ನು ಹೊಸ ಸಾಲಿಗೆ ಸರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print a third line with your favourite DSA topic.', kn: 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ DSA ವಿಷಯದೊಂದಿಗೆ ಮೂರನೇ ಸಾಲು ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'class Main { public static void main(String[] args) { System.out.println("text"); } }',
      code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Setup complete!");\n        System.out.println("Time to learn Java");\n    }\n}`,
      output: 'Setup complete!\nTime to learn Java',
      explain: [
        { line: 1, en: 'Every Java program lives inside a class; this one is named Main.', kn: 'ಪ್ರತಿ Java ಪ್ರೋಗ್ರಾಂ ಒಂದು ಕ್ಲಾಸ್ ಒಳಗೆ ಇರುತ್ತದೆ; ಇದರ ಹೆಸರು Main.' },
        { line: 2, en: 'main is the fixed entry point Java looks for when you run the program.', kn: 'ಪ್ರೋಗ್ರಾಂ ಓಡಿಸಿದಾಗ Java ಹುಡುಕುವ ನಿಗದಿತ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್ main.' },
        { line: 3, en: 'System.out.println prints the text and ends the line.', kn: 'System.out.println ಪಠ್ಯ ಮುದ್ರಿಸಿ ಸಾಲು ಮುಗಿಸುತ್ತದೆ.' },
        { line: 5, en: 'Braces close main and then the class.', kn: 'ಬ್ರೇಸ್‌ಗಳು ಮೊದಲು main, ನಂತರ ಕ್ಲಾಸ್ ಮುಚ್ಚುತ್ತವೆ.' },
      ],
      execution: [
        { en: 'javac compiles the class to bytecode; java runs that bytecode on the JVM.', kn: 'javac ಕ್ಲಾಸ್ ಅನ್ನು ಬೈಟ್‌ಕೋಡ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ; java ಆ ಬೈಟ್‌ಕೋಡ್ ಅನ್ನು JVM ನಲ್ಲಿ ಓಡಿಸುತ್ತದೆ.' },
        { en: 'The JVM runs the two println calls one after another.', kn: 'JVM ಎರಡು println ಕರೆಗಳನ್ನು ಒಂದಾದ ಮೇಲೊಂದು ಓಡಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a third System.out.println with your name.', kn: 'ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ಮೂರನೇ System.out.println ಸೇರಿಸಿ.' },
    },
    javascript: {
      syntax: 'console.log("text");',
      code: `// Setup check for Node.js\nconsole.log("Setup complete!");\nconsole.log("Time to learn JavaScript");`,
      output: 'Setup complete!\nTime to learn JavaScript',
      explain: [
        { line: 1, en: 'A // comment is ignored by the JavaScript engine.', kn: '// ಕಾಮೆಂಟ್ ಅನ್ನು JavaScript ಎಂಜಿನ್ ನಿರ್ಲಕ್ಷಿಸುತ್ತದೆ.' },
        { line: 2, en: 'console.log prints its argument followed by a new line.', kn: 'console.log ತನ್ನ ಆರ್ಗ್ಯುಮೆಂಟ್ ಮುದ್ರಿಸಿ ಹೊಸ ಸಾಲಿಗೆ ಹೋಗುತ್ತದೆ.' },
        { line: 3, en: 'Statements run in order, so the second line prints second.', kn: 'ಸೂಚನೆಗಳು ಕ್ರಮವಾಗಿ ಓಡುತ್ತವೆ, ಆದ್ದರಿಂದ ಎರಡನೇ ಸಾಲು ಎರಡನೆಯದಾಗಿ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Node.js reads the script, parses it, then executes each statement top to bottom.', kn: 'Node.js ಸ್ಕ್ರಿಪ್ಟ್ ಓದಿ, ಪಾರ್ಸ್ ಮಾಡಿ, ನಂತರ ಪ್ರತಿ ಸೂಚನೆಯನ್ನು ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಓಡಿಸುತ್ತದೆ.' },
        { en: 'console.log writes to the terminal through process.stdout.', kn: 'console.log process.stdout ಮೂಲಕ ಟರ್ಮಿನಲ್‌ಗೆ ಬರೆಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a third console.log with your goal.', kn: 'ನಿಮ್ಮ ಗುರಿಯೊಂದಿಗೆ ಮೂರನೇ console.log ಸೇರಿಸಿ.' },
    },
  },

  'first-program': {
    python: {
      syntax: 'print("Hello, Monster!")',
      code: `print("Hello, Monster!")\nprint("I will master Python")`,
      output: 'Hello, Monster!\nI will master Python',
      explain: [
        { line: 1, en: 'Text in quotes is a string; print shows it exactly.', kn: 'ಉಲ್ಲೇಖದ ಒಳಗಿನ ಪಠ್ಯ ಸ್ಟ್ರಿಂಗ್; print ಅದನ್ನು ಹಾಗೆಯೇ ತೋರಿಸುತ್ತದೆ.' },
        { line: 2, en: 'Each print call produces one line of output.', kn: 'ಪ್ರತಿ print ಕರೆ ಒಂದು ಸಾಲಿನ ಔಟ್‌ಪುಟ್ ನೀಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python runs line 1, then line 2, then the program ends.', kn: 'Python ಮೊದಲು ಸಾಲು 1, ನಂತರ ಸಾಲು 2 ಓಡಿಸಿ ಪ್ರೋಗ್ರಾಂ ಮುಗಿಸುತ್ತದೆ.' },
        { en: 'Nothing is stored in memory because there are no variables yet.', kn: 'ಇನ್ನೂ ವೇರಿಯೇಬಲ್ ಇಲ್ಲದಿರುವುದರಿಂದ ಮೆಮೊರಿಯಲ್ಲಿ ಏನೂ ಸಂಗ್ರಹವಾಗುವುದಿಲ್ಲ.' },
      ],
      tryIt: { en: 'Print a third line that says what you want to build.', kn: 'ನೀವು ಕಟ್ಟಲು ಬಯಸುವುದನ್ನು ಹೇಳುವ ಮೂರನೇ ಸಾಲು ಮುದ್ರಿಸಿ.' },
    },
    c: {
      syntax: 'printf("text\\n");',
      code: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, Monster!\\n");\n    printf("I will master C\\n");\n    return 0;\n}`,
      output: 'Hello, Monster!\nI will master C',
      explain: [
        { line: 4, en: 'printf prints the text; the \\n at the end breaks the line.', kn: 'printf ಪಠ್ಯ ಮುದ್ರಿಸುತ್ತದೆ; ಕೊನೆಯ \\n ಸಾಲು ಮುರಿಯುತ್ತದೆ.' },
        { line: 5, en: 'The second printf starts on the new line created above.', kn: 'ಎರಡನೇ printf ಮೇಲಿನ ಹೊಸ ಸಾಲಿನಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
        { line: 6, en: 'return 0 ends main and reports success.', kn: 'return 0 main ಮುಗಿಸಿ ಯಶಸ್ಸನ್ನು ತಿಳಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The compiled program enters main and calls printf twice.', kn: 'ಕಂಪೈಲ್ ಆದ ಪ್ರೋಗ್ರಾಂ main ಗೆ ಪ್ರವೇಶಿಸಿ printf ಅನ್ನು ಎರಡು ಬಾರಿ ಕರೆಯುತ್ತದೆ.' },
        { en: 'Each printf writes characters to standard output.', kn: 'ಪ್ರತಿ printf ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್‌ಗೆ ಅಕ್ಷರಗಳನ್ನು ಬರೆಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change the second line to your own name and run it.', kn: 'ಎರಡನೇ ಸಾಲನ್ನು ನಿಮ್ಮ ಹೆಸರಿಗೆ ಬದಲಿಸಿ ಓಡಿಸಿ.' },
    },
    cpp: {
      syntax: 'cout << "text" << endl;',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Monster!" << endl;\n    cout << "I will master C++" << endl;\n    return 0;\n}`,
      output: 'Hello, Monster!\nI will master C++',
      explain: [
        { line: 5, en: 'cout is the output stream; << pushes the string into it.', kn: 'cout ಔಟ್‌ಪುಟ್ ಸ್ಟ್ರೀಮ್; << ಸ್ಟ್ರಿಂಗ್ ಅನ್ನು ಅದಕ್ಕೆ ಕಳುಹಿಸುತ್ತದೆ.' },
        { line: 5, en: 'endl adds a newline and flushes the output buffer.', kn: 'endl ಹೊಸ ಸಾಲು ಸೇರಿಸಿ ಔಟ್‌ಪುಟ್ ಬಫರ್ ಖಾಲಿ ಮಾಡುತ್ತದೆ.' },
        { line: 7, en: 'return 0 exits main with a success code.', kn: 'return 0 ಯಶಸ್ಸಿನ ಕೋಡ್‌ನೊಂದಿಗೆ main ನಿಂದ ನಿರ್ಗಮಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The program starts at main and sends two strings to cout.', kn: 'ಪ್ರೋಗ್ರಾಂ main ನಿಂದ ಆರಂಭವಾಗಿ cout ಗೆ ಎರಡು ಸ್ಟ್ರಿಂಗ್ ಕಳುಹಿಸುತ್ತದೆ.' },
        { en: 'endl flushes each line to the screen immediately.', kn: 'endl ಪ್ರತಿ ಸಾಲನ್ನು ತಕ್ಷಣ ಸ್ಕ್ರೀನ್‌ಗೆ ಕಳುಹಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print a third line with an emoji-free cheer message.', kn: 'ಮೂರನೇ ಸಾಲಿನಲ್ಲಿ ಪ್ರೋತ್ಸಾಹದ ಸಂದೇಶ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'System.out.println("text");',
      code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Monster!");\n        System.out.println("I will master Java");\n    }\n}`,
      output: 'Hello, Monster!\nI will master Java',
      explain: [
        { line: 3, en: 'println prints its argument and moves to the next line.', kn: 'println ತನ್ನ ಆರ್ಗ್ಯುಮೆಂಟ್ ಮುದ್ರಿಸಿ ಮುಂದಿನ ಸಾಲಿಗೆ ಹೋಗುತ್ತದೆ.' },
        { line: 4, en: 'Strings in Java use double quotes and capital S in String.', kn: 'Java ನಲ್ಲಿ ಸ್ಟ್ರಿಂಗ್‌ಗಳಿಗೆ ಡಬಲ್ ಉಲ್ಲೇಖ ಮತ್ತು String ನಲ್ಲಿ ದೊಡ್ಡ S.' },
        { line: 4, en: 'Each statement ends with a semicolon.', kn: 'ಪ್ರತಿ ಸೂಚನೆ ಸೆಮಿಕೋಲನ್‌ನಿಂದ ಮುಗಿಯುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The JVM loads class Main and invokes its main method.', kn: 'JVM Main ಕ್ಲಾಸ್ ಲೋಡ್ ಮಾಡಿ ಅದರ main ವಿಧಾನ ಕರೆಯುತ್ತದೆ.' },
        { en: 'The two println calls execute in order.', kn: 'ಎರಡು println ಕರೆಗಳು ಕ್ರಮವಾಗಿ ಓಡುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Add a third println with the name of your college.', kn: 'ನಿಮ್ಮ ಕಾಲೇಜಿನ ಹೆಸರಿನೊಂದಿಗೆ ಮೂರನೇ println ಸೇರಿಸಿ.' },
    },
    javascript: {
      syntax: 'console.log("text");',
      code: `console.log("Hello, Monster!");\nconsole.log("I will master JavaScript");`,
      output: 'Hello, Monster!\nI will master JavaScript',
      explain: [
        { line: 1, en: 'console.log prints the string to the terminal.', kn: 'console.log ಸ್ಟ್ರಿಂಗ್ ಅನ್ನು ಟರ್ಮಿನಲ್‌ಗೆ ಮುದ್ರಿಸುತ್ತದೆ.' },
        { line: 2, en: 'Semicolons are optional in JavaScript but keep code clear.', kn: 'JavaScript ನಲ್ಲಿ ಸೆಮಿಕೋಲನ್ ಐಚ್ಛಿಕ, ಆದರೆ ಸ್ಪಷ್ಟತೆಗೆ ಒಳ್ಳೆಯದು.' },
      ],
      execution: [
        { en: 'Node reads both statements and runs them top to bottom.', kn: 'Node ಎರಡೂ ಸೂಚನೆಗಳನ್ನು ಓದಿ ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಓಡಿಸುತ್ತದೆ.' },
        { en: 'Each console.log call writes one line.', kn: 'ಪ್ರತಿ console.log ಕರೆ ಒಂದು ಸಾಲು ಬರೆಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print your name on a third line.', kn: 'ಮೂರನೇ ಸಾಲಿನಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಮುದ್ರಿಸಿ.' },
    },
  },

  'variables': {
    python: {
      syntax: 'name = value',
      code: `totalMarks = 85\nbonus = 10\ntotalMarks = totalMarks + bonus\nprint("Final marks:", totalMarks)`,
      output: 'Final marks: 95',
      explain: [
        { line: 1, en: 'Creates the variable totalMarks and stores 85 in it.', kn: 'totalMarks ವೇರಿಯೇಬಲ್ ಸೃಷ್ಟಿಸಿ ಅದರಲ್ಲಿ 85 ಇಡುತ್ತದೆ.' },
        { line: 2, en: 'Creates bonus and stores 10.', kn: 'bonus ಸೃಷ್ಟಿಸಿ 10 ಇಡುತ್ತದೆ.' },
        { line: 3, en: 'The right side is calculated first (85 + 10), then stored back.', kn: 'ಮೊದಲು ಬಲಭಾಗ ಲೆಕ್ಕವಾಗುತ್ತದೆ (85 + 10), ನಂತರ ಮತ್ತೆ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.' },
        { line: 4, en: 'print shows the label and the current value of totalMarks.', kn: 'print ಲೇಬಲ್ ಮತ್ತು totalMarks ನ ಪ್ರಸ್ತುತ ಮೌಲ್ಯ ತೋರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python creates a binding for totalMarks to the object 85.', kn: 'Python totalMarks ಎಂಬ ಹೆಸರನ್ನು 85 ಪೂರ್ಣಾಂಕ ವಸ್ತುವಿಗೆ ಜೋಡಿಸುತ್ತದೆ.' },
        { en: 'Line 3 computes a new integer 95 and rebinds totalMarks to it.', kn: 'ಸಾಲು 3 ಹೊಸ ಪೂರ್ಣಾಂಕ 95 ಲೆಕ್ಕ ಮಾಡಿ totalMarks ಅನ್ನು ಅದಕ್ಕೆ ಜೋಡಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change bonus to 20 and predict the output before running.', kn: 'bonus ಅನ್ನು 20 ಗೆ ಬದಲಿಸಿ, ಓಡಿಸುವ ಮೊದಲು ಔಟ್‌ಪುಟ್ ಊಹಿಸಿ.' },
    },
    c: {
      syntax: 'int name = value;',
      code: `#include <stdio.h>\n\nint main(void) {\n    int totalMarks = 85;\n    int bonus = 10;\n    totalMarks = totalMarks + bonus;\n    printf("Final marks: %d\\n", totalMarks);\n    return 0;\n}`,
      output: 'Final marks: 95',
      explain: [
        { line: 4, en: 'int declares a whole-number variable and initialises it to 85.', kn: 'int ಪೂರ್ಣಾಂಕ ವೇರಿಯೇಬಲ್ ಘೋಷಿಸಿ 85 ಇಡುತ್ತದೆ.' },
        { line: 6, en: 'The addition runs first, then the result is stored in totalMarks.', kn: 'ಮೊದಲು ಸಂಕಲನ, ನಂತರ ಫಲಿತಾಂಶ totalMarks ನಲ್ಲಿ ಸಂಗ್ರಹ.' },
        { line: 7, en: '%d is a placeholder replaced by the integer value.', kn: '%d ಸ್ಥಾನಧಾರಕ; ಅದರ ಜಾಗದಲ್ಲಿ ಪೂರ್ಣಾಂಕ ಮೌಲ್ಯ ಬರುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each int reserves a small box in memory that holds a whole number.', kn: 'ಪ್ರತಿ int ಮೆಮೊರಿಯಲ್ಲಿ ಪೂರ್ಣಾಂಕ ಇಡುವ ಚಿಕ್ಕ ಪೆಟ್ಟಿಗೆ ಮೀಸಲಿಡುತ್ತದೆ.' },
        { en: 'Line 6 reads the box, adds 10 and writes 95 back into the same box.', kn: 'ಸಾಲು 6 ಪೆಟ್ಟಿಗೆ ಓದಿ, 10 ಸೇರಿಸಿ, 95 ಅನ್ನು ಅದೇ ಪೆಟ್ಟಿಗೆಗೆ ಬರೆಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a second variable and print the total of both.', kn: 'ಎರಡನೇ ವೇರಿಯೇಬಲ್ ಸೇರಿಸಿ ಎರಡರ ಮೊತ್ತ ಮುದ್ರಿಸಿ.' },
    },
    cpp: {
      syntax: 'int name = value;',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int totalMarks = 85;\n    int bonus = 10;\n    totalMarks = totalMarks + bonus;\n    cout << "Final marks: " << totalMarks << endl;\n    return 0;\n}`,
      output: 'Final marks: 95',
      explain: [
        { line: 5, en: 'Declares an int variable named totalMarks with value 85.', kn: 'totalMarks ಎಂಬ int ವೇರಿಯೇಬಲ್ 85 ಮೌಲ್ಯದೊಂದಿಗೆ ಘೋಷಿಸುತ್ತದೆ.' },
        { line: 7, en: 'Reads totalMarks, adds bonus and assigns the result back.', kn: 'totalMarks ಓದಿ, bonus ಸೇರಿಸಿ ಫಲಿತಾಂಶವನ್ನು ಮತ್ತೆ ಇಡುತ್ತದೆ.' },
        { line: 8, en: 'cout can chain text and variables with <<.', kn: 'cout << ನಿಂದ ಪಠ್ಯ ಮತ್ತು ವೇರಿಯೇಬಲ್‌ಗಳನ್ನು ಸರಪಳಿಯಾಗಿ ಬರೆಯಬಹುದು.' },
      ],
      execution: [
        { en: 'totalMarks lives in memory as a 4-byte integer.', kn: 'totalMarks ಮೆಮೊರಿಯಲ್ಲಿ 4 ಬೈಟ್ ಪೂರ್ಣಾಂಕವಾಗಿ ಇರುತ್ತದೆ.' },
        { en: 'The assignment stores 95 in that same memory location.', kn: 'ನಿಯೋಜನೆ ಅದೇ ಮೆಮೊರಿ ಸ್ಥಳದಲ್ಲಿ 95 ಇಡುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a const double percentage = 95.5 and print it.', kn: 'const double percentage = 95.5 ಸೇರಿಸಿ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'int name = value;',
      code: `public class Main {\n    public static void main(String[] args) {\n        int totalMarks = 85;\n        int bonus = 10;\n        totalMarks = totalMarks + bonus;\n        System.out.println("Final marks: " + totalMarks);\n    }\n}`,
      output: 'Final marks: 95',
      explain: [
        { line: 3, en: 'Java requires every variable to have a type: here int.', kn: 'Java ನಲ್ಲಿ ಪ್ರತಿ ವೇರಿಯೇಬಲ್‌ಗೆ ಟೈಪ್ ಕಡ್ಡಾಯ: ಇಲ್ಲಿ int.' },
        { line: 5, en: 'The sum 95 is stored back into the same variable.', kn: 'ಮೊತ್ತ 95 ಅದೇ ವೇರಿಯೇಬಲ್‌ಗೆ ಮರಳಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.' },
        { line: 6, en: '+ joins text and a number into one string for printing.', kn: '+ ಪಠ್ಯ ಮತ್ತು ಸಂಖ್ಯೆಯನ್ನು ಒಂದೇ ಸ್ಟ್ರಿಂಗ್ ಆಗಿ ಸೇರಿಸಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The JVM allocates an int slot for totalMarks on the stack.', kn: 'JVM ಸ್ಟ್ಯಾಕ್‌ನಲ್ಲಿ totalMarks ಗಾಗಿ int ಜಾಗ ಮೀಸಲಿಡುತ್ತದೆ.' },
        { en: 'Line 5 computes 95 and overwrites the old value 85.', kn: 'ಸಾಲು 5 95 ಲೆಕ್ಕ ಮಾಡಿ ಹಳೆಯ ಮೌಲ್ಯ 85 ಅನ್ನು ಬದಲಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Change totalMarks to 40 and bonus to 5; check the new output.', kn: 'totalMarks 40 ಮತ್ತು bonus 5 ಆಗಿ ಬದಲಿಸಿ ಹೊಸ ಔಟ್‌ಪುಟ್ ನೋಡಿ.' },
    },
    javascript: {
      syntax: 'let name = value;  const name = value;',
      code: `let totalMarks = 85;\nconst bonus = 10;\ntotalMarks = totalMarks + bonus;\nconsole.log("Final marks: " + totalMarks);`,
      output: 'Final marks: 95',
      explain: [
        { line: 1, en: 'let creates a variable whose value can change later.', kn: 'let ಮೌಲ್ಯ ಬದಲಾಗಬಹುದಾದ ವೇರಿಯೇಬಲ್ ಸೃಷ್ಟಿಸುತ್ತದೆ.' },
        { line: 2, en: 'const creates a constant that cannot be reassigned.', kn: 'const ಮತ್ತೆ ಬದಲಿಸಲಾಗದ ಸ್ಥಿರಾಂಕ ಸೃಷ್ಟಿಸುತ್ತದೆ.' },
        { line: 3, en: 'totalMarks is updated using its old value plus bonus.', kn: 'totalMarks ತನ್ನ ಹಳೆಯ ಮೌಲ್ಯ ಮತ್ತು bonus ನಿಂದ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'JavaScript numbers are floating point, so 85 + 10 is exactly 95.', kn: 'JavaScript ಸಂಖ್ಯೆಗಳು ಫ್ಲೋಟಿಂಗ್ ಪಾಯಿಂಟ್, ಆದ್ದರಿಂದ 85 + 10 ನಿಖರವಾಗಿ 95.' },
        { en: 'String concatenation with + builds the printed sentence.', kn: '+ ನಿಂದ ಸ್ಟ್ರಿಂಗ್ ಜೋಡಣೆ ಮುದ್ರಿತ ವಾಕ್ಯವನ್ನು ರೂಪಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Try reassigning bonus and see the error const protects you from.', kn: 'bonus ಅನ್ನು ಬದಲಿಸಿ ನೋಡಿ; const ನಿಮ್ಮನ್ನು ತಪ್ಪಿನಿಂದ ಕಾಯುತ್ತದೆ.' },
    },
  },

  'input-output': {
    python: {
      syntax: 'name = input()  |  print(value)',
      stdin: 'Arjun 21',
      code: `name, ageText = input().split()\nage = int(ageText)\nprint(name + " is " + str(age) + " years old")`,
      output: 'Arjun is 21 years old',
      explain: [
        { line: 1, en: 'input() reads one line; split() cuts it into two words.', kn: 'input() ಒಂದು ಸಾಲು ಓದುತ್ತದೆ; split() ಅದನ್ನು ಎರಡು ಪದಗಳಾಗಿ ಕತ್ತರಿಸುತ್ತದೆ.' },
        { line: 2, en: 'Input arrives as text, so int() converts age to a number.', kn: 'ಇನ್‌ಪುಟ್ ಪಠ್ಯವಾಗಿ ಬರುತ್ತದೆ, ಆದ್ದರಿಂದ int() ವಯಸ್ಸನ್ನು ಸಂಖ್ಯೆಗೆ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 3, en: 'str(age) turns the number back to text so + can join it.', kn: '+ ಜೋಡಿಸಲು str(age) ಸಂಖ್ಯೆಯನ್ನು ಮತ್ತೆ ಪಠ್ಯಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'The program waits for input; "Arjun 21" is fed through standard input.', kn: 'ಪ್ರೋಗ್ರಾಂ ಇನ್‌ಪುಟ್‌ಗಾಗಿ ಕಾಯುತ್ತದೆ; "Arjun 21" ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ ಮೂಲಕ ಬರುತ್ತದೆ.' },
        { en: 'The computed sentence is written to standard output.', kn: 'ಲೆಕ್ಕಿಸಿದ ವಾಕ್ಯ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್‌ಗೆ ಬರೆಯಲಾಗುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Run with your own name and age in the input box.', kn: 'ಇನ್‌ಪುಟ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ವಯಸ್ಸು ಹಾಕಿ ಓಡಿಸಿ.' },
    },
    c: {
      syntax: 'scanf("%d", &n);  printf("%d\\n", n);',
      stdin: 'Arjun 21',
      code: `#include <stdio.h>\n\nint main(void) {\n    char name[50];\n    int age;\n    scanf("%s %d", name, &age);\n    printf("%s is %d years old\\n", name, age);\n    return 0;\n}`,
      output: 'Arjun is 21 years old',
      explain: [
        { line: 4, en: 'A char array with room for 50 characters stores the name.', kn: '50 ಅಕ್ಷರಗಳ ಜಾಗವಿರುವ char ಅರೇ ಹೆಸರನ್ನು ಇಡುತ್ತದೆ.' },
        { line: 6, en: 'scanf reads a word into name and an integer into age; & passes the address.', kn: 'scanf ಪದವನ್ನು name ಗೆ, ಪೂರ್ಣಾಂಕವನ್ನು age ಗೆ ಓದುತ್ತದೆ; & ವಿಳಾಸ ಕೊಡುತ್ತದೆ.' },
        { line: 7, en: '%s and %d are replaced by the two values.', kn: '%s ಮತ್ತು %d ಜಾಗದಲ್ಲಿ ಆ ಎರಡು ಮೌಲ್ಯಗಳು ಬರುತ್ತವೆ.' },
      ],
      execution: [
        { en: 'scanf takes characters from standard input and converts digits to an int.', kn: 'scanf ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್‌ನಿಂದ ಅಕ್ಷರ ತೆಗೆದು ಅಂಕಿಗಳನ್ನು int ಆಗಿ ಬದಲಿಸುತ್ತದೆ.' },
        { en: 'printf formats the sentence and writes it to standard output.', kn: 'printf ವಾಕ್ಯವನ್ನು ರೂಪಿಸಿ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್‌ಗೆ ಬರೆಯುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Add a third input for city and print it too.', kn: 'ನಗರಕ್ಕಾಗಿ ಮೂರನೇ ಇನ್‌ಪುಟ್ ಸೇರಿಸಿ ಅದನ್ನೂ ಮುದ್ರಿಸಿ.' },
    },
    cpp: {
      syntax: 'cin >> n;  cout << n << endl;',
      stdin: 'Arjun 21',
      code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int age;\n    cin >> name >> age;\n    cout << name << " is " << age << " years old" << endl;\n    return 0;\n}`,
      output: 'Arjun is 21 years old',
      explain: [
        { line: 6, en: 'string is a ready-made text type that grows as needed.', kn: 'string ಬೇಕಾದಷ್ಟು ಬೆಳೆಯುವ ಸಿದ್ಧ ಪಠ್ಯ ಟೈಪ್.' },
        { line: 8, en: 'cin reads a word and then an integer, converting automatically.', kn: 'cin ಪದವನ್ನು ನಂತರ ಪೂರ್ಣಾಂಕವನ್ನು ಓದಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 9, en: 'cout chains strings and values; the compiler picks the right format.', kn: 'cout ಸ್ಟ್ರಿಂಗ್ ಮತ್ತು ಮೌಲ್ಯಗಳನ್ನು ಸೇರಿಸುತ್ತದೆ; ಸರಿಯಾದ ರೂಪವನ್ನು ಕಂಪೈಲರ್ ಆರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'operator>> extracts name and age from the input buffer.', kn: 'operator>> ಇನ್‌ಪುಟ್ ಬಫರ್‌ನಿಂದ name ಮತ್ತು age ತೆಗೆಯುತ್ತದೆ.' },
        { en: 'operator<< prints the parts from left to right.', kn: 'operator<< ಭಾಗಗಳನ್ನು ಎಡದಿಂದ ಬಲಕ್ಕೆ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Read a third value and include it in the sentence.', kn: 'ಮೂರನೇ ಮೌಲ್ಯ ಓದಿ ವಾಕ್ಯದಲ್ಲಿ ಸೇರಿಸಿ.' },
    },
    java: {
      syntax: 'Scanner sc = new Scanner(System.in); int n = sc.nextInt();',
      stdin: 'Arjun 21',
      code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        int age = sc.nextInt();\n        System.out.println(name + " is " + age + " years old");\n    }\n}`,
      output: 'Arjun is 21 years old',
      explain: [
        { line: 5, en: 'Scanner wraps standard input and gives typed read methods.', kn: 'Scanner ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ ಸುತ್ತಿ ಟೈಪ್ ಮಾಡಿದ ಓದುವ ವಿಧಾನ ನೀಡುತ್ತದೆ.' },
        { line: 6, en: 'sc.next() reads one word as a String.', kn: 'sc.next() ಒಂದು ಪದವನ್ನು String ಆಗಿ ಓದುತ್ತದೆ.' },
        { line: 7, en: 'sc.nextInt() reads a whole number, skipping whitespace.', kn: 'sc.nextInt() ಜಾಗ ಬಿಟ್ಟು ಪೂರ್ಣಾಂಕ ಓದುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Scanner buffers the input stream and parses tokens on demand.', kn: 'Scanner ಇನ್‌ಪುಟ್ ಸ್ಟ್ರೀಮ್ ಬಫರ್ ಮಾಡಿ ಬೇಕಾದಾಗ ಟೋಕನ್ ಪಾರ್ಸ್ ಮಾಡುತ್ತದೆ.' },
        { en: 'println joins the parts with + and prints the line.', kn: 'println + ನಿಂದ ಭಾಗ ಸೇರಿಸಿ ಸಾಲು ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Read a city with sc.next() and print it too.', kn: 'sc.next() ನಿಂದ ನಗರ ಓದಿ ಅದನ್ನೂ ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: "const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/);",
      stdin: 'Arjun 21',
      code: `const data = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/);\nconst name = data[0];\nconst age = Number(data[1]);\nconsole.log(name + " is " + age + " years old");`,
      output: 'Arjun is 21 years old',
      explain: [
        { line: 1, en: 'Reads all of standard input (fd 0) as text and splits it on whitespace.', kn: 'ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ (fd 0) ಅನ್ನು ಪಠ್ಯವಾಗಿ ಓದಿ ಸ್ಪೇಸ್‌ನಲ್ಲಿ ವಿಭಜಿಸುತ್ತದೆ.' },
        { line: 3, en: 'Number() converts the text token to a numeric value.', kn: 'Number() ಪಠ್ಯ ಟೋಕನ್ ಅನ್ನು ಸಂಖ್ಯೆಗೆ ಬದಲಿಸುತ್ತದೆ.' },
        { line: 4, en: 'console.log prints the joined sentence.', kn: 'console.log ಸೇರಿಸಿದ ವಾಕ್ಯ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'readFileSync(0) blocks until the whole input is available.', kn: 'readFileSync(0) ಪೂರ್ಣ ಇನ್‌ಪುಟ್ ಬರುವವರೆಗೆ ಕಾಯುತ್ತದೆ.' },
        { en: 'The array data holds ["Arjun", "21"] and is used to build the answer.', kn: 'data ಅರೇಯಲ್ಲಿ ["Arjun", "21"] ಇದೆ; ಅದರಿಂದ ಉತ್ತರ ರೂಪುಗೊಳ್ಳುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Read a third token and print a full sentence with it.', kn: 'ಮೂರನೇ ಟೋಕನ್ ಓದಿ ಅದರೊಂದಿಗೆ ಪೂರ್ಣ ವಾಕ್ಯ ಮುದ್ರಿಸಿ.' },
    },
  },

  'operators': {
    python: {
      syntax: 'a + b  a - b  a * b  a / b  a // b  a % b  |  a == b  a < b  |  and, or, not',
      code: `result = 2 + 3 * 4\nquotient = 17 // 5\nremainder = 17 % 5\nprint(result)\nprint(quotient, remainder)`,
      output: '14\n3 2',
      explain: [
        { line: 1, en: 'Multiplication runs before addition, so 3 * 4 is done first.', kn: 'ಸಂಕಲನಕ್ಕಿಂತ ಗುಣಾಕಾರ ಮೊದಲು, ಆದ್ದರಿಂದ 3 * 4 ಮೊದಲು ಲೆಕ್ಕವಾಗುತ್ತದೆ.' },
        { line: 2, en: '// is integer division: it throws away the fraction.', kn: '// ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ: ದಶಮಾಂಶ ಭಾಗ ಬಿಟ್ಟುಬಿಡುತ್ತದೆ.' },
        { line: 3, en: '% gives the remainder after division.', kn: '% ಭಾಗಾಕಾರದ ನಂತರ ಉಳಿಯುವ ಶೇಷ ನೀಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Python evaluates the expression by precedence, then left to right.', kn: 'Python ಆದ್ಯತೆಯ ಪ್ರಕಾರ, ನಂತರ ಎಡದಿಂದ ಬಲಕ್ಕೆ ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಲೆಕ್ಕಿಸುತ್ತದೆ.' },
        { en: 'print with two values separates them with a space.', kn: 'ಎರಡು ಮೌಲ್ಯಗಳೊಂದಿಗೆ print ಅವನ್ನು ಸ್ಪೇಸ್‌ನಿಂದ ಬೇರ್ಪಡಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print (2 + 3) * 4 and compare it with 2 + 3 * 4.', kn: '(2 + 3) * 4 ಮುದ್ರಿಸಿ 2 + 3 * 4 ಜೊತೆ ಹೋಲಿಸಿ.' },
    },
    c: {
      syntax: 'a + b, a * b, a / b, a % b  |  a == b, a < b  |  a && b, a || b, !a',
      code: `#include <stdio.h>\n\nint main(void) {\n    int result = 2 + 3 * 4;\n    int quotient = 17 / 5;\n    int remainder = 17 % 5;\n    printf("%d\\n", result);\n    printf("%d %d\\n", quotient, remainder);\n    return 0;\n}`,
      output: '14\n3 2',
      explain: [
        { line: 4, en: 'Uses normal precedence: * before +.', kn: 'ಸಾಮಾನ್ಯ ಆದ್ಯತೆ: + ಗಿಂತ ಮೊದಲು *.' },
        { line: 5, en: 'Dividing two ints gives an int; the fraction is truncated.', kn: 'ಎರಡು int ಭಾಗಿಸಿದರೆ ಫಲಿತಾಂಶ int; ದಶಮಾಂಶ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ.' },
        { line: 6, en: '% returns the remainder of the integer division.', kn: '% ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರದ ಶೇಷ ನೀಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'Each expression is computed at run time and stored in its int variable.', kn: 'ಪ್ರತಿ ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಓಡುವಾಗ ಲೆಕ್ಕವಾಗಿ ತನ್ನ int ವೇರಿಯೇಬಲ್‌ನಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.' },
        { en: 'printf prints the values with %d placeholders.', kn: 'printf %d ಸ್ಥಾನಧಾರಕಗಳೊಂದಿಗೆ ಮೌಲ್ಯಗಳನ್ನು ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print 17 / 5 as a double using 17.0 / 5 and see the difference.', kn: '17.0 / 5 ಬಳಸಿ 17 / 5 ಅನ್ನು double ಆಗಿ ಮುದ್ರಿಸಿ ವ್ಯತ್ಯಾಸ ನೋಡಿ.' },
    },
    cpp: {
      syntax: 'a + b, a * b, a / b, a % b  |  a == b, a < b  |  a && b, a || b, !a',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int result = 2 + 3 * 4;\n    int quotient = 17 / 5;\n    int remainder = 17 % 5;\n    cout << result << endl;\n    cout << quotient << " " << remainder << endl;\n    return 0;\n}`,
      output: '14\n3 2',
      explain: [
        { line: 5, en: 'Precedence applies exactly as in maths.', kn: 'ಗಣಿತದಂತೆಯೇ ಆದ್ಯತೆ ಅನ್ವಯಿಸುತ್ತದೆ.' },
        { line: 6, en: 'Integer division keeps only the whole part.', kn: 'ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಪೂರ್ಣ ಭಾಗವನ್ನು ಮಾತ್ರ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ.' },
        { line: 7, en: '% is the remainder operator, useful for even/odd checks.', kn: '% ಶೇಷ ಆಪರೇಟರ್; ಸಮ/ಬೆಸ ಪರೀಕ್ಷೆಗೆ ಉಪಯುಕ್ತ.' },
      ],
      execution: [
        { en: 'The compiler may fold constant expressions at compile time.', kn: 'ಕಂಪೈಲರ್ ಸ್ಥಿರ ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ಗಳನ್ನು ಕಂಪೈಲ್ ಸಮಯದಲ್ಲೇ ಲೆಕ್ಕಿಸಬಹುದು.' },
        { en: 'The final values are streamed to cout in order.', kn: 'ಅಂತಿಮ ಮೌಲ್ಯಗಳು ಕ್ರಮವಾಗಿ cout ಗೆ ಹರಿಯುತ್ತವೆ.' },
      ],
      tryIt: { en: 'Compute 7 % 3 and 7 / 2 and print both.', kn: '7 % 3 ಮತ್ತು 7 / 2 ಲೆಕ್ಕ ಮಾಡಿ ಎರಡನ್ನೂ ಮುದ್ರಿಸಿ.' },
    },
    java: {
      syntax: 'a + b, a * b, a / b, a % b  |  a == b, a < b  |  a && b, a || b, !a',
      code: `public class Main {\n    public static void main(String[] args) {\n        int result = 2 + 3 * 4;\n        int quotient = 17 / 5;\n        int remainder = 17 % 5;\n        System.out.println(result);\n        System.out.println(quotient + " " + remainder);\n    }\n}`,
      output: '14\n3 2',
      explain: [
        { line: 3, en: 'Multiplication before addition, just like maths.', kn: 'ಗಣಿತದಂತೆ ಸಂಕಲನಕ್ಕಿಂತ ಮೊದಲು ಗುಣಾಕಾರ.' },
        { line: 4, en: 'int / int is integer division in Java.', kn: 'Java ನಲ್ಲಿ int / int ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ.' },
        { line: 5, en: '% gives the remainder; 17 = 3 * 5 + 2.', kn: '% ಶೇಷ ನೀಡುತ್ತದೆ; 17 = 3 * 5 + 2.' },
      ],
      execution: [
        { en: 'Java evaluates each initialiser and stores the int result.', kn: 'Java ಪ್ರತಿ ಇನಿಶಿಯಲೈಸರ್ ಲೆಕ್ಕಿಸಿ int ಫಲಿತಾಂಶವನ್ನು ಇಡುತ್ತದೆ.' },
        { en: 'println converts numbers to text automatically.', kn: 'println ಸಂಖ್ಯೆಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪಠ್ಯಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Print 17.0 / 5 to see decimal division.', kn: 'ದಶಮಾಂಶ ಭಾಗಾಕಾರ ನೋಡಲು 17.0 / 5 ಮುದ್ರಿಸಿ.' },
    },
    javascript: {
      syntax: 'a + b, a * b, a / b, a % b  |  a === b, a < b  |  a && b, a || b, !a',
      code: `const result = 2 + 3 * 4;\nconst quotient = Math.floor(17 / 5);\nconst remainder = 17 % 5;\nconsole.log(result);\nconsole.log(quotient, remainder);`,
      output: '14\n3 2',
      explain: [
        { line: 1, en: 'Precedence is the same as in maths.', kn: 'ಆದ್ಯತೆ ಗಣಿತದಂತೆಯೇ ಇದೆ.' },
        { line: 2, en: 'JavaScript / always gives a decimal, so Math.floor keeps the whole part.', kn: 'JavaScript / ಯಾವಾಗಲೂ ದಶಮಾಂಶ ನೀಡುತ್ತದೆ, ಆದ್ದರಿಂದ Math.floor ಪೂರ್ಣ ಭಾಗ ಇಡುತ್ತದೆ.' },
        { line: 3, en: '% returns the remainder.', kn: '% ಶೇಷವನ್ನು ನೀಡುತ್ತದೆ.' },
      ],
      execution: [
        { en: 'All numbers are doubles, so 17 / 5 becomes 3.4 before floor.', kn: 'ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳು double, ಆದ್ದರಿಂದ 17 / 5 ಮೊದಲು 3.4 ಆಗುತ್ತದೆ.' },
        { en: 'console.log prints both values separated by a space.', kn: 'console.log ಎರಡೂ ಮೌಲ್ಯಗಳನ್ನು ಸ್ಪೇಸ್‌ನಿಂದ ಬೇರ್ಪಡಿಸಿ ಮುದ್ರಿಸುತ್ತದೆ.' },
      ],
      tryIt: { en: 'Compute 17 % 5 and check it matches the printed remainder.', kn: '17 % 5 ಲೆಕ್ಕ ಮಾಡಿ ಮುದ್ರಿತ ಶೇಷಕ್ಕೆ ಹೊಂದುತ್ತದೆಯೇ ನೋಡಿ.' },
    },
  },
};
