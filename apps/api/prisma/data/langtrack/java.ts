import type { LangTrackSpec } from '../langtrack-types';

/**
 * Java — the complete Learning Track for DSA MONSTER.
 *
 * Module 1 topics are fully authored and validated (compiled with javac and executed on the JVM).
 * Every explanation, example and problem below is written for Java only: JDK / JRE / JVM,
 * .java source files, javac and java, class + public static void main(String[] args),
 * System.out.println and java.util.Scanner.
 */
export const JAVA_TRACK: LangTrackSpec = {
  key: 'java',
  modules: [
    {
      order: 1,
      title: 'Java Foundations',
      titleKn: 'Java ಮೂಲಗಳು',
      description: 'Install the JDK, compile with javac, run with java, then master variables, types, operators and console input.',
      icon: 'BookOpen',
    },
    {
      order: 2,
      title: 'Control Flow & Methods',
      titleKn: 'ನಿಯಂತ್ರಣ ಹರಿವು ಮತ್ತು ಮೆಥಡ್‌ಗಳು',
      description: 'Branch with if/else and switch, repeat with for and while, then break problems into reusable methods and recursion.',
      icon: 'Layers',
    },
    {
      order: 3,
      title: 'Arrays & Strings',
      titleKn: 'ಅರೇ ಮತ್ತು ಸ್ಟ್ರಿಂಗ್‌ಗಳು',
      description: 'Store many values in arrays, walk 2D grids, and process text with String and StringBuilder.',
      icon: 'Box',
    },
    {
      order: 4,
      title: 'OOP: Classes & Objects',
      titleKn: 'OOP: ಕ್ಲಾಸ್ ಮತ್ತು ಆಬ್ಜೆಕ್ಟ್‌ಗಳು',
      description: 'Model real things with classes, constructors, encapsulation and static members.',
      icon: 'Boxes',
    },
    {
      order: 5,
      title: 'Inheritance, Interfaces & Polymorphism',
      titleKn: 'ಇನ್‌ಹೆರಿಟೆನ್ಸ್, ಇಂಟರ್‌ಫೇಸ್ ಮತ್ತು ಪಾಲಿಮಾರ್ಫಿಸಂ',
      description: 'Reuse and extend classes, program to interfaces, and let one call take many shapes.',
      icon: 'GitBranch',
    },
    {
      order: 6,
      title: 'Exceptions, Collections & Generics',
      titleKn: 'ಎಕ್ಸೆಪ್ಶನ್, ಕಲೆಕ್ಷನ್ ಮತ್ತು ಜೆನೆರಿಕ್ಸ್',
      description: 'Handle failures with try/catch, pick the right List, Set or Map, and write type-safe generic code.',
      icon: 'FolderOpen',
    },
    {
      order: 7,
      title: 'Streams, Files, JDBC & Multithreading',
      titleKn: 'ಸ್ಟ್ರೀಮ್, ಫೈಲ್, JDBC ಮತ್ತು ಮಲ್ಟಿಥ್ರೆಡಿಂಗ್',
      description: 'Process data with the Stream API, read and write files, query a database through JDBC and run tasks on threads.',
      icon: 'Server',
    },
    {
      order: 8,
      title: 'Java DSA & Projects',
      titleKn: 'Java DSA ಮತ್ತು ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು',
      description: 'Apply Java to complexity analysis, searching, sorting, linked lists, trees, graphs, greedy, DP and a capstone project.',
      icon: 'Coffee',
    },
  ],
  topics: [
    // ------------------------------------------------------------------ 1
    {
      status: 'PUBLISHED',
      slug: 'setup-and-first-program',
      module: 1,
      title: 'Java Setup, JDK & First Program',
      titleKn: 'Java ಸೆಟಪ್, JDK ಮತ್ತು ಮೊದಲ ಪ್ರೋಗ್ರಾಂ',
      summary: 'Install the JDK, learn what JDK, JRE and JVM each do, compile a .java file with javac and run the .class bytecode with java.',
      summaryKn: 'JDK ಸ್ಥಾಪಿಸಿ, JDK, JRE ಮತ್ತು JVM ಪ್ರತಿಯೂ ಏನು ಮಾಡುತ್ತದೆ ಎಂದು ತಿಳಿಯಿರಿ, .java ಫೈಲ್ ಅನ್ನು javac ನಿಂದ ಕಂಪೈಲ್ ಮಾಡಿ .class ಬೈಟ್‌ಕೋಡ್ ಅನ್ನು java ನಿಂದ ಓಡಿಸಿ.',
      minutes: 15,
      xp: 100,
      concept: {
        en: {
          what: 'Java is a compiled, statically typed language that runs on the JVM. You install the JDK (Java Development Kit), which bundles the compiler javac, the JRE (Java Runtime Environment) and the JVM (Java Virtual Machine). You write source code in a .java file, `javac Hello.java` compiles it into Hello.class bytecode, and `java Hello` asks the JVM to execute that bytecode. Your first program is a class named Hello that contains public static void main(String[] args) and calls System.out.println("Hello, Monster!").',
          why: 'Every Java tool you will touch later — IntelliJ, Maven, Gradle, Spring, Android Studio — is only a wrapper around these two commands. Knowing exactly what javac and java do turns "it does not work" into a precise question: is this a compile-time problem or a runtime problem?',
          real: 'Banking cores, Amazon order services, Minecraft servers and most Android apps are written in Java or its bytecode family. One Hello.class file runs unchanged on Windows, macOS, Linux and a cloud server, because each machine has a JVM that understands the same bytecode.',
          how: 'Install a JDK (Temurin, OpenJDK or Oracle JDK — version 17 or 21 LTS), then check it: `javac -version` and `java -version` must both answer. Save the source in Hello.java, compile with `javac Hello.java` (this writes Hello.class in the same folder), run with `java Hello` (class name, no extension). Statements end with a semicolon ;, blocks sit inside { }, comments are // or /* ... */. JDK 11+ can also launch a single file with `java Hello.java`, but you still need javac to see compile errors.',
          rules: [
            'The file name must match the public class name exactly, including case: public class Hello lives in Hello.java.',
            'Compile with `javac Hello.java`, then run the class name: `java Hello` — never `java Hello.class` or `java Hello.java`.',
            'A runnable program needs exactly this entry point: `public static void main(String[] args)`.',
            'Every statement ends with a semicolon ; and every block is wrapped in curly braces { }.',
            'Java is case-sensitive: System.out.println, System.out.Println and string are three different (and mostly wrong) things.',
          ],
          mistakes: [
            'Declaring public class Hello inside a file called Main.java — javac answers: class Hello is public, should be declared in a file named Hello.java.',
            'Writing print("Hello") or System.out.printn("Hello") — Java has no print() function and method names are case-sensitive.',
            'Trying to run `java Hello.class` or `java Main.java` (the file) after compiling — the java command expects the class name without the extension.',
          ],
        },
        kn: {
          what: 'Java ಒಂದು ಕಂಪೈಲ್ಡ್ ಮತ್ತು ಸ್ಟ್ಯಾಟಿಕ್ ಟೈಪ್ಡ್ ಭಾಷೆ; ಅದು JVM ಮೇಲೆ ಓಡುತ್ತದೆ. ನೀವು ಸ್ಥಾಪಿಸುವುದು JDK (Java Development Kit) — ಅದರೊಳಗೆ ಕಂಪೈಲರ್ `javac`, JRE (Java Runtime Environment) ಮತ್ತು JVM (Java Virtual Machine) ಇರುತ್ತವೆ. ಕೋಡ್ ಅನ್ನು .java ಫೈಲ್‌ನಲ್ಲಿ ಬರೆಯುತ್ತೀರಿ, `javac Hello.java` ಅದನ್ನು Hello.class ಬೈಟ್‌ಕೋಡ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ, `java Hello` JVM ಗೆ ಆ ಬೈಟ್‌ಕೋಡ್ ಚಲಾಯಿಸುವಂತೆ ಹೇಳುತ್ತದೆ. ನಿಮ್ಮ ಮೊದಲ ಪ್ರೋಗ್ರಾಂ = `public static void main(String[] args)` ಇರುವ Hello ಎಂಬ ಕ್ಲಾಸ್, ಅದು `System.out.println("Hello, Monster!");` ಎಂದು ಕರೆಯುತ್ತದೆ.',
          why: 'ಮುಂದೆ ನೀವು ಬಳಸುವ ಪ್ರತಿ Java ಟೂಲ್ — IntelliJ, Maven, Gradle, Spring, Android Studio — ಈ ಎರಡು ಆಜ್ಞೆಗಳ ಸುತ್ತ ಇರುವ ಕವಚ ಮಾತ್ರ. javac ಮತ್ತು java ನಿಖರವಾಗಿ ಏನು ಮಾಡುತ್ತವೆ ಎಂದು ಗೊತ್ತಿದ್ದರೆ "ಇದು ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ" ಎಂಬುದು "ಇದು ಕಂಪೈಲ್ ಸಮಯದ ತೊಂದರೆಯೇ ಅಥವಾ ರನ್ ಟೈಮ್ ತೊಂದರೆಯೇ?" ಎಂಬ ನಿಖರ ಪ್ರಶ್ನೆಯಾಗುತ್ತದೆ.',
          real: 'ಬ್ಯಾಂಕ್‌ಗಳ ಕೋರ್ ಸಿಸ್ಟಂ, Amazon ನ ಆರ್ಡರ್ ಸೇವೆಗಳು, Minecraft ಸರ್ವರ್‌ಗಳು ಮತ್ತು ಬಹುತೇಕ Android ಆ್ಯಪ್‌ಗಳು Java ನಲ್ಲಿ (ಅಥವಾ ಅದರ ಬೈಟ್‌ಕೋಡ್ ಕುಟುಂಬದಲ್ಲಿ) ಬರೆದಿವೆ. ಒಂದೇ Hello.class ಫೈಲ್ Windows, macOS, Linux ಮತ್ತು ಕ್ಲೌಡ್ ಸರ್ವರ್‌ನಲ್ಲಿ ಬದಲಾವಣೆ ಇಲ್ಲದೆ ಓಡುತ್ತದೆ, ಏಕೆಂದರೆ ಎಲ್ಲರೂ ಒಂದೇ ಬೈಟ್‌ಕೋಡ್ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ JVM ಹೊಂದಿದ್ದಾರೆ.',
          how: 'JDK ಸ್ಥಾಪಿಸಿ (Temurin, OpenJDK ಅಥವಾ Oracle JDK — 17 ಅಥವಾ 21 LTS ಒಳ್ಳೆಯದು), ನಂತರ ಪರಿಶೀಲಿಸಿ: `javac -version` ಮತ್ತು `java -version` ಎರಡೂ ಉತ್ತರಿಸಬೇಕು. ಕೋಡ್ ಅನ್ನು Hello.java ನಲ್ಲಿ ಉಳಿಸಿ, `javac Hello.java` ನಿಂದ ಕಂಪೈಲ್ ಮಾಡಿ (ಅದೇ ಫೋಲ್ಡರ್‌ನಲ್ಲಿ Hello.class ಸೃಷ್ಟಿಯಾಗುತ್ತದೆ), ನಂತರ `java Hello` ನಿಂದ ಓಡಿಸಿ (ಕ್ಲಾಸ್ ಹೆಸರು ಮಾತ್ರ, ಎಕ್ಸ್‌ಟೆನ್ಶನ್ ಇಲ್ಲ). ಸೂಚನೆಗಳು ; ನಿಂದ ಮುಗಿಯುತ್ತವೆ, ಬ್ಲಾಕ್‌ಗಳು { } ಒಳಗೆ ಇರುತ್ತವೆ, ಕಾಮೆಂಟ್ // ಅಥವಾ /* ... */. JDK 11+ ನಲ್ಲಿ ಒಂದೇ ಫೈಲ್ ಅನ್ನು `java Hello.java` ಎಂದೂ ಓಡಿಸಬಹುದು, ಆದರೆ ಕಂಪೈಲ್ ದೋಷಗಳನ್ನು ನೋಡಲು javac ಬೇಕೇ ಬೇಕು.',
          rules: [
            'ಫೈಲ್ ಹೆಸರು ಮತ್ತು public ಕ್ಲಾಸ್ ಹೆಸರು ಅಕ್ಷರಕ್ಕೆ ಅಕ್ಷರ ಸಮಾನವಾಗಿರಬೇಕು: public class Hello ಫೈಲ್ Hello.java ನಲ್ಲಿ ಇರಬೇಕು.',
            '`javac Hello.java` ನಿಂದ ಕಂಪೈಲ್ ಮಾಡಿ, ನಂತರ ಕ್ಲಾಸ್ ಹೆಸರಿಂದ ಓಡಿಸಿ: `java Hello` — `java Hello.class` ಅಥವಾ `java Hello.java` ಅಲ್ಲ.',
            'ಓಡುವ ಪ್ರೋಗ್ರಾಂಗೆ ನಿಖರವಾಗಿ ಈ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್ ಬೇಕು: `public static void main(String[] args)`.',
            'ಪ್ರತಿ ಸೂಚನೆ ; ನಿಂದ ಮುಗಿಯುತ್ತದೆ ಮತ್ತು ಪ್ರತಿ ಬ್ಲಾಕ್ { } ಒಳಗೆ ಇರುತ್ತದೆ.',
            'Java ಕೇಸ್-ಸೆನ್ಸಿಟಿವ್: System.out.println, System.out.Println ಮತ್ತು string ಮೂರು ಬೇರೆ ಬೇರೆ (ಮತ್ತು ಬಹುತೇಕ ತಪ್ಪು) ವಿಷಯಗಳು.',
          ],
          mistakes: [
            'Main.java ಫೈಲ್‌ನಲ್ಲಿ public class Hello ಘೋಷಿಸುವುದು — javac ಹೇಳುತ್ತದೆ: class Hello is public, should be declared in a file named Hello.java.',
            'print("Hello") ಅಥವಾ System.out.printn("Hello") ಬರೆಯುವುದು — Java ನಲ್ಲಿ print() ಫಂಕ್ಷನ್ ಇಲ್ಲ ಮತ್ತು ಮೆಥಡ್ ಹೆಸರುಗಳು ಕೇಸ್-ಸೆನ್ಸಿಟಿವ್.',
            'ಕಂಪೈಲ್ ಆದ ಮೇಲೆ `java Hello.class` ಅಥವಾ `java Main.java` ಓಡಿಸುವುದು — java ಆಜ್ಞೆಗೆ ಎಕ್ಸ್‌ಟೆನ್ಶನ್ ಇಲ್ಲದ ಕ್ಲಾಸ್ ಹೆಸರು ಬೇಕು.',
          ],
        },
      },
      visual: {
        type: 'pipeline',
        title: 'From Hello.java to printed output',
        titleKn: 'Hello.java ನಿಂದ ಮುದ್ರಿತ ಔಟ್‌ಪುಟ್‌ವರೆಗೆ',
        steps: [
          { label: 'Write Hello.java', labelKn: 'Hello.java ಬರೆಯಿರಿ', detail: 'Save a public class named Hello in a file called Hello.java. File name and class name must match exactly.', detailKn: 'Hello ಎಂಬ public ಕ್ಲಾಸ್ ಅನ್ನು Hello.java ಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸಿ. ಫೈಲ್ ಹೆಸರು ಮತ್ತು ಕ್ಲಾಸ್ ಹೆಸರು ಅಕ್ಷರಕ್ಕೆ ಅಕ್ಷರ ಸಮಾನವಾಗಿರಬೇಕು.', values: ['Hello.java', 'javac', 'Hello.class', 'JVM', 'stdout'], highlight: [0] },
          { label: 'javac compiles', labelKn: 'javac ಕಂಪೈಲ್ ಮಾಡುತ್ತದೆ', detail: '`javac Hello.java` checks syntax and types, then writes Hello.class bytecode next to your source file. A mistake here is a compile-time error.', detailKn: '`javac Hello.java` ವಾಕ್ಯರಚನೆ ಮತ್ತು ಟೈಪ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ನಿಮ್ಮ ಸೋರ್ಸ್ ಫೈಲ್ ಪಕ್ಕದಲ್ಲೇ Hello.class ಬೈಟ್‌ಕೋಡ್ ಬರೆಯುತ್ತದೆ. ಇಲ್ಲಿ ಆಗುವ ತಪ್ಪು ಕಂಪೈಲ್-ಟೈಮ್ ದೋಷ.', values: ['Hello.java', 'javac', 'Hello.class', 'JVM', 'stdout'], highlight: [1] },
          { label: 'JVM loads the class', labelKn: 'JVM ಕ್ಲಾಸ್ ಲೋಡ್ ಮಾಡುತ್ತದೆ', detail: '`java Hello` starts the JVM, loads Hello.class and looks for public static void main(String[] args). A missing main is a runtime failure.', detailKn: '`java Hello` JVM ಆರಂಭಿಸಿ Hello.class ಲೋಡ್ ಮಾಡಿ public static void main(String[] args) ಹುಡುಕುತ್ತದೆ. main ಇಲ್ಲದಿದ್ದರೆ ರನ್-ಟೈಮ್ ವೈಫಲ್ಯ.', values: ['Hello.java', 'javac', 'Hello.class', 'JVM', 'stdout'], highlight: [3] },
          { label: 'main runs, println writes', labelKn: 'main ಓಡುತ್ತದೆ, println ಬರೆಯುತ್ತದೆ', detail: 'System.out.println("Hello, Monster!") writes the text plus a newline to standard output; the program ends with exit code 0.', detailKn: 'System.out.println("Hello, Monster!") ಪಠ್ಯ ಮತ್ತು ಹೊಸ ಸಾಲನ್ನು ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್‌ಗೆ ಬರೆಯುತ್ತದೆ; ಪ್ರೋಗ್ರಾಂ ಎಕ್ಸಿಟ್ ಕೋಡ್ 0 ನೊಂದಿಗೆ ಮುಗಿಯುತ್ತದೆ.', values: ['Hello.java', 'javac', 'Hello.class', 'JVM', 'stdout'], highlight: [4] },
        ],
      },
      code: {
        syntax: `public class Main {
    public static void main(String[] args) {
        System.out.println("text");   // prints text, then a newline
        System.out.print("text");     // prints text, cursor stays on the line
        System.out.printf("%d %.2f%n", 7, 3.5);  // formatted print
    }
}`,
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Monster!");
        System.out.println("Compiled once, runs on any JVM.");
    }
}`,
        stdin: '',
        output: 'Hello, Monster!\nCompiled once, runs on any JVM.',
        explain: [
          { line: 1, en: 'Declares the class Main. Because it is public, this file must be saved as Main.java.', kn: 'Main ಎಂಬ ಕ್ಲಾಸ್ ಘೋಷಿಸುತ್ತದೆ. ಅದು public ಆಗಿರುವುದರಿಂದ ಫೈಲ್ Main.java ಆಗಿರಬೇಕು.' },
          { line: 2, en: 'The entry point the JVM calls: public (reachable from outside), static (no object needed), void (returns nothing), main, and String[] args for command-line arguments.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್: public (ಹೊರಗಿನಿಂದ ತಲುಪಬಹುದು), static (ಆಬ್ಜೆಕ್ಟ್ ಬೇಡ), void (ಏನನ್ನೂ ಮರಳಿ ಕೊಡುವುದಿಲ್ಲ), main, ಮತ್ತು ಕಮಾಂಡ್-ಲೈನ್ ಆರ್ಗ್ಯುಮೆಂಟ್‌ಗಳಿಗೆ String[] args.' },
          { line: 3, en: 'System is a built-in class, out is its standard-output stream, and println writes the text and then moves to a new line.', kn: 'System ಒಂದು ಬಿಲ್ಟ್-ಇನ್ ಕ್ಲಾಸ್, out ಅದರ ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್ ಸ್ಟ್ರೀಮ್, println ಪಠ್ಯ ಬರೆದು ಹೊಸ ಸಾಲಿಗೆ ಹೋಗುತ್ತದೆ.' },
          { line: 4, en: 'The second println runs after the first one, so its text appears on the second line of the output.', kn: 'ಎರಡನೇ println ಮೊದಲನೆಯ ನಂತರ ಓಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಅದರ ಪಠ್ಯ ಔಟ್‌ಪುಟ್‌ನ ಎರಡನೇ ಸಾಲಿನಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.' },
          { line: 5, en: 'Closes the body of main.', kn: 'main ನ ಬಾಡಿ ಮುಗಿಯುತ್ತದೆ.' },
          { line: 6, en: 'Closes the class body. Nothing may be written after this brace except comments.', kn: 'ಕ್ಲಾಸ್ ಬಾಡಿ ಮುಗಿಯುತ್ತದೆ. ಈ ಬ್ರೇಸ್ ನಂತರ ಕಾಮೆಂಟ್ ಹೊರತುಪಡಿಸಿ ಏನೂ ಬರೆಯಬಾರದು.' },
        ],
        execution: [
          { en: 'You run `javac Main.java`. javac parses the class, checks that main has the right signature and writes Main.class bytecode.', kn: 'ನೀವು `javac Main.java` ಓಡಿಸುತ್ತೀರಿ. javac ಕ್ಲಾಸ್ ಪಾರ್ಸ್ ಮಾಡಿ, main ಸರಿಯಾದ ಸಿಗ್ನೇಚರ್ ಹೊಂದಿದೆಯೇ ಪರಿಶೀಲಿಸಿ Main.class ಬೈಟ್‌ಕೋಡ್ ಬರೆಯುತ್ತದೆ.' },
          { en: 'You run `java Main`. The JVM starts, loads Main.class and finds the method main(String[] args).', kn: 'ನೀವು `java Main` ಓಡಿಸುತ್ತೀರಿ. JVM ಆರಂಭವಾಗಿ Main.class ಲೋಡ್ ಮಾಡಿ main(String[] args) ಮೆಥಡ್ ಕಂಡುಕೊಳ್ಳುತ್ತದೆ.' },
          { en: 'Line 3 executes: System.out.println sends Hello, Monster! followed by a newline to stdout.', kn: '3ನೇ ಸಾಲು ಚಲಾವಣೆಯಾಗುತ್ತದೆ: System.out.println Hello, Monster! ಮತ್ತು ಹೊಸ ಸಾಲನ್ನು ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್‌ಗೆ ಕಳುಹಿಸುತ್ತದೆ.' },
          { en: 'Line 4 executes and writes the second line; main returns and the JVM exits with code 0.', kn: '4ನೇ ಸಾಲು ಚಲಾವಣೆಯಾಗಿ ಎರಡನೇ ಸಾಲು ಬರೆಯುತ್ತದೆ; main ಮರಳುತ್ತದೆ ಮತ್ತು JVM ಎಕ್ಸಿಟ್ ಕೋಡ್ 0 ನೊಂದಿಗೆ ಹೊರಡುತ್ತದೆ.' },
        ],
        mistakes: [
          { bad: 'public class Hello {   // saved as Main.java', good: 'public class Main {   // saved as Main.java', en: 'A public class must live in a file with exactly its name. Rename the file or the class.', kn: 'public ಕ್ಲಾಸ್ ತನ್ನ ಹೆಸರಿನ ಫೈಲ್‌ನಲ್ಲೇ ಇರಬೇಕು. ಫೈಲ್ ಅಥವಾ ಕ್ಲಾಸ್ ಹೆಸರನ್ನು ಬದಲಿಸಿ.' },
          { bad: 'System.out.printn("Hello, Monster!")', good: 'System.out.println("Hello, Monster!");', en: 'Method names are case-sensitive and the statement needs a semicolon; javac reports "cannot find symbol: method printn".', kn: 'ಮೆಥಡ್ ಹೆಸರುಗಳು ಕೇಸ್-ಸೆನ್ಸಿಟಿವ್ ಮತ್ತು ಸೂಚನೆಗೆ ಸೆಮಿಕೋಲನ್ ಬೇಕು; javac "cannot find symbol: method printn" ಎನ್ನುತ್ತದೆ.' },
          { bad: 'print("Hello, Monster!")', good: 'System.out.println("Hello, Monster!");', en: 'That is Python syntax. In Java printing is a method call on System.out.', kn: 'ಅದು Python ವಾಕ್ಯರಚನೆ. Java ನಲ್ಲಿ ಮುದ್ರಣ ಎಂದರೆ System.out ಮೇಲಿನ ಮೆಥಡ್ ಕರೆ.' },
        ],
        debug: { en: 'Read javac output from the first line: `Main.java:3: error: \';\' expected` gives the file, the line number and the message, then the source line with a caret pointing at the exact place. Fix that line and run javac again. A runtime failure looks totally different — a stack trace that begins with Exception in thread "main" — and there javac already succeeded, so look at the line printed in the stack trace.', kn: 'javac ನ ಔಟ್‌ಪುಟ್ ಅನ್ನು ಮೊದಲ ಸಾಲಿನಿಂದ ಓದಿ: `Main.java:3: error: \';\' expected` ಎಂಬುದು ಫೈಲ್, ಸಾಲಿನ ಸಂಖ್ಯೆ ಮತ್ತು ಸಂದೇಶ ಕೊಟ್ಟು, ನಂತರ ಸೋರ್ಸ್ ಸಾಲನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಆ ಸಾಲನ್ನು ಸರಿಪಡಿಸಿ ಮತ್ತೆ javac ಓಡಿಸಿ. ರನ್-ಟೈಮ್ ವೈಫಲ್ಯ ಸಂಪೂರ್ಣ ಬೇರೆ ರೂಪದಲ್ಲಿ ಬರುತ್ತದೆ — Exception in thread "main" ಎಂದು ಆರಂಭವಾಗುವ ಸ್ಟ್ಯಾಕ್ ಟ್ರೇಸ್ — ಆಗ javac ಯಶಸ್ವಿಯಾಗಿತ್ತು, ಆದ್ದರಿಂದ ಸ್ಟ್ಯಾಕ್ ಟ್ರೇಸ್ ತೋರಿಸುವ ಸಾಲನ್ನು ನೋಡಿ.' },
        tryIt: { en: 'Change the text inside the first println, recompile with javac and run again. Then delete the semicolon at the end of one println, run javac and read the three parts of the error: file, line number and message.', kn: 'ಮೊದಲ println ಒಳಗಿನ ಪಠ್ಯ ಬದಲಿಸಿ, javac ನಿಂದ ಮತ್ತೆ ಕಂಪೈಲ್ ಮಾಡಿ ಓಡಿಸಿ. ನಂತರ ಒಂದು println ಕೊನೆಯಲ್ಲಿರುವ ಸೆಮಿಕೋಲನ್ ಅಳಿಸಿ javac ಓಡಿಸಿ ದೋಷದ ಮೂರು ಭಾಗಗಳನ್ನು ಓದಿ: ಫೈಲ್, ಸಾಲಿನ ಸಂಖ್ಯೆ ಮತ್ತು ಸಂದೇಶ.' },
      },
      teacher: {
        problem: { en: 'Write a complete Java program saved as Main.java that prints three lines: the name Arjun, the text Java Day 1, and the word READY in capitals.', kn: 'Main.java ಎಂದು ಉಳಿಸುವ ಪೂರ್ಣ Java ಪ್ರೋಗ್ರಾಂ ಬರೆಯಿರಿ. ಅದು ಮೂರು ಸಾಲುಗಳನ್ನು ಮುದ್ರಿಸುತ್ತದೆ: Arjun ಹೆಸರು, Java Day 1 ಪಠ್ಯ ಮತ್ತು ದೊಡ್ಡ ಅಕ್ಷರದಲ್ಲಿ READY.' },
        inputExample: '(no input)',
        outputExample: 'Arjun\nJava Day 1\nREADY',
        thinking: [
          { title: 'Frame the program', titleKn: 'ಪ್ರೋಗ್ರಾಂನ ಚೌಕಟ್ಟು', en: 'A Java program needs a public class plus a main method before any statement can run. Since the file is Main.java, the class must be public class Main.', kn: 'ಯಾವುದೇ ಸೂಚನೆ ಓಡುವ ಮೊದಲು Java ಪ್ರೋಗ್ರಾಂಗೆ public ಕ್ಲಾಸ್ ಮತ್ತು main ಮೆಥಡ್ ಬೇಕು. ಫೈಲ್ Main.java ಆಗಿರುವುದರಿಂದ ಕ್ಲಾಸ್ public class Main ಆಗಿರಬೇಕು.' },
          { title: 'One println per line', titleKn: 'ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು println', en: 'Three separate lines means three println calls — each one already adds a newline, so no "\\n" is needed inside the text.', kn: 'ಮೂರು ಪ್ರತ್ಯೇಕ ಸಾಲುಗಳು ಎಂದರೆ ಮೂರು println ಕರೆಗಳು — ಪ್ರತಿಯೂ ಹೊಸ ಸಾಲು ಸೇರಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಪಠ್ಯದ ಒಳಗೆ "\\n" ಬೇಕಿಲ್ಲ.' },
          { title: 'Order and compile', titleKn: 'ಕ್ರಮ ಮತ್ತು ಕಂಪೈಲ್', en: 'The calls run top to bottom, so the output order equals the call order. Save, run javac Main.java, then java Main and compare line by line.', kn: 'ಕರೆಗಳು ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಓಡುತ್ತವೆ, ಆದ್ದರಿಂದ ಔಟ್‌ಪುಟ್ ಕ್ರಮವೇ ಕರೆಗಳ ಕ್ರಮ. ಉಳಿಸಿ, javac Main.java ಓಡಿಸಿ, ನಂತರ java Main ಓಡಿಸಿ ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ ಹೋಲಿಸಿ.' },
        ],
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Arjun");
        System.out.println("Java Day 1");
        System.out.println("READY");
    }
}`,
        stdin: '',
        expected: 'Arjun\nJava Day 1\nREADY',
        explain: [
          { line: 1, en: 'The public class is named Main because the file is Main.java.', kn: 'ಫೈಲ್ Main.java ಆಗಿರುವುದರಿಂದ public ಕ್ಲಾಸ್ ಹೆಸರು Main.' },
          { line: 2, en: 'The one signature the JVM will call: public static void main(String[] args).', kn: 'JVM ಕರೆಯುವ ಏಕೈಕ ಸಿಗ್ನೇಚರ್: public static void main(String[] args).' },
          { line: 3, en: 'First println writes Arjun and a newline.', kn: 'ಮೊದಲ println Arjun ಮತ್ತು ಹೊಸ ಸಾಲು ಬರೆಯುತ್ತದೆ.' },
          { line: 4, en: 'Second println writes Java Day 1 on line 2. Note that READY is written by us in capitals — Java does not change case.', kn: 'ಎರಡನೇ println ಎರಡನೇ ಸಾಲಿನಲ್ಲಿ Java Day 1 ಬರೆಯುತ್ತದೆ. READY ನಾವೇ ದೊಡ್ಡ ಅಕ್ಷರದಲ್ಲಿ ಬರೆದಿದ್ದೇವೆ — Java ಅಕ್ಷರದ ಗಾತ್ರ ಬದಲಿಸುವುದಿಲ್ಲ.' },
          { line: 5, en: 'Third println writes READY on line 3, then the program ends.', kn: 'ಮೂರನೇ println ಮೂರನೇ ಸಾಲಿನಲ್ಲಿ READY ಬರೆದು ಪ್ರೋಗ್ರಾಂ ಮುಗಿಯುತ್ತದೆ.' },
          { line: 6, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 7, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        verify: { en: 'Run it: the terminal shows exactly three lines. Check spelling and spaces character by character — Arjun (capital A), Java Day 1 (a space, then the digit 1) and READY (all capitals, no full stop).', kn: 'ಓಡಿಸಿ: ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ನಿಖರವಾಗಿ ಮೂರು ಸಾಲುಗಳು ಕಾಣುತ್ತವೆ. ಅಕ್ಷರ ಮತ್ತು ಸ್ಪೇಸ್‌ಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಪರಿಶೀಲಿಸಿ — Arjun (ದೊಡ್ಡ A), Java Day 1 (ಸ್ಪೇಸ್, ನಂತರ ಅಂಕಿ 1) ಮತ್ತು READY (ಎಲ್ಲ ದೊಡ್ಡ ಅಕ್ಷರ, ಚುಕ್ಕೆ ಇಲ್ಲ).' },
        why: { en: 'The program works because a class named Main in Main.java satisfies the file-name rule, main has the exact signature the JVM looks for, and each println call writes its own line. Compile once with javac, run any number of times with java.', kn: 'Main.java ನಲ್ಲಿ Main ಕ್ಲಾಸ್ ಇರುವುದರಿಂದ ಫೈಲ್-ಹೆಸರಿನ ನಿಯಮ ಪಾಲನೆಯಾಗುತ್ತದೆ, main JVM ಹುಡುಕುವ ನಿಖರ ಸಿಗ್ನೇಚರ್ ಹೊಂದಿದೆ ಮತ್ತು ಪ್ರತಿ println ತನ್ನದೇ ಸಾಲು ಬರೆಯುತ್ತದೆ. javac ನಿಂದ ಒಮ್ಮೆ ಕಂಪೈಲ್ ಮಾಡಿ, java ನಿಂದ ಎಷ್ಟು ಬಾರಿ ಬೇಕಾದರೂ ಓಡಿಸಿ.' },
        check: {
          question: { en: 'Main.java holds public class Main with a main method. After you run `javac Main.java`, which new file appears in the folder?', kn: 'Main.java ನಲ್ಲಿ main ಮೆಥಡ್ ಇರುವ public class Main ಇದೆ. `javac Main.java` ಓಡಿಸಿದ ಮೇಲೆ ಫೋಲ್ಡರ್‌ನಲ್ಲಿ ಯಾವ ಹೊಸ ಫೈಲ್ ಕಾಣಿಸುತ್ತದೆ?' },
          options: ['Main.class', 'Main.exe', 'Main.jar', 'main.class'],
          optionsKn: ['Main.class', 'Main.exe', 'Main.jar', 'main.class'],
          answer: 0,
          explain: { en: 'javac writes one .class file per class, named exactly after the class (Main), so it is Main.class with a capital M.', kn: 'javac ಪ್ರತಿ ಕ್ಲಾಸ್‌ಗೆ ಒಂದು .class ಫೈಲ್ ಬರೆಯುತ್ತದೆ, ಅದರ ಹೆಸರು ಕ್ಲಾಸ್ ಹೆಸರೇ (Main), ಆದ್ದರಿಂದ ದೊಡ್ಡ M ಯೊಂದಿಗೆ Main.class.' },
        },
      },
      mastery: {
        passPercent: 80,
        questions: [
          { kind: 'MCQ', prompt: { en: 'Which command compiles Hello.java into bytecode?', kn: 'Hello.java ಅನ್ನು ಬೈಟ್‌ಕೋಡ್ ಆಗಿ ಕಂಪೈಲ್ ಮಾಡುವ ಆಜ್ಞೆ ಯಾವುದು?' }, options: ['javac Hello.java', 'java Hello.java', 'javac Hello.class', 'javac -run Hello'], answer: 0, explain: { en: 'javac takes the source file and writes Hello.class; java then runs the class.', kn: 'javac ಸೋರ್ಸ್ ಫೈಲ್ ತೆಗೆದುಕೊಂಡು Hello.class ಬರೆಯುತ್ತದೆ; ನಂತರ java ಆ ಕ್ಲಾಸ್ ಓಡಿಸುತ್ತದೆ.' }, tag: 'compile' },
          { kind: 'MCQ', prompt: { en: 'Which part of the JDK actually executes the .class bytecode?', kn: 'JDK ಯ ಯಾವ ಭಾಗವು .class ಬೈಟ್‌ಕೋಡ್ ಅನ್ನು ನಿಜವಾಗಿ ಚಲಾಯಿಸುತ್ತದೆ?' }, options: ['The JVM', 'javac', 'The JDK installer', 'The .class file itself'], answer: 0, explain: { en: 'javac only translates; the Java Virtual Machine inside the JRE loads and executes the bytecode.', kn: 'javac ಕೇವಲ ಅನುವಾದ ಮಾಡುತ್ತದೆ; JRE ಯೊಳಗಿನ Java Virtual Machine ಬೈಟ್‌ಕೋಡ್ ಲೋಡ್ ಮಾಡಿ ಚಲಾಯಿಸುತ್ತದೆ.' }, tag: 'jvm' },
          { kind: 'OUTPUT', prompt: { en: 'What does this program print?\nSystem.out.println("Hi");\nSystem.out.println("there");', kn: 'ಈ ಪ್ರೋಗ್ರಾಂ ಏನು ಮುದ್ರಿಸುತ್ತದೆ?\nSystem.out.println("Hi");\nSystem.out.println("there");' }, options: ['Hi and there on two separate lines', 'Hi there on one line', 'Hithere on one line', 'A compile-time error'], answer: 0, explain: { en: 'println adds a newline after each call, so the two words land on different lines.', kn: 'println ಪ್ರತಿ ಕರೆಯ ನಂತರ ಹೊಸ ಸಾಲು ಸೇರಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಎರಡು ಪದಗಳು ಬೇರೆ ಬೇರೆ ಸಾಲಿನಲ್ಲಿ ಬರುತ್ತವೆ.' }, tag: 'println' },
          { kind: 'ERROR', prompt: { en: 'A file named Main.java starts with `public class Hello {`. What does javac report?', kn: 'Main.java ಎಂಬ ಫೈಲ್ `public class Hello {` ನಿಂದ ಆರಂಭವಾಗುತ್ತದೆ. javac ಏನು ಹೇಳುತ್ತದೆ?' }, options: ['class Hello is public, should be declared in a file named Hello.java', 'cannot find symbol: main', 'reached end of file while parsing', 'missing return statement'], answer: 0, explain: { en: 'A public class must live in a file with exactly its name, so the compiler rejects the mismatch before anything runs.', kn: 'public ಕ್ಲಾಸ್ ತನ್ನ ಹೆಸರಿನ ಫೈಲ್‌ನಲ್ಲೇ ಇರಬೇಕು, ಆದ್ದರಿಂದ ಏನೂ ಓಡುವ ಮೊದಲೇ ಕಂಪೈಲರ್ ಈ ಹೊಂದಾಣಿಕೆಯಿಲ್ಲದಿರುವಿಕೆಯನ್ನು ತಿರಸ್ಕರಿಸುತ್ತದೆ.' }, tag: 'file-name' },
          { kind: 'MCQ', prompt: { en: 'Which signature is the correct entry point for a Java program?', kn: 'Java ಪ್ರೋಗ್ರಾಂನ ಸರಿಯಾದ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್ ಸಿಗ್ನೇಚರ್ ಯಾವುದು?' }, options: ['public static void main(String[] args)', 'public void main()', 'static main(String[] args)', 'public static main(String args[])'], answer: 0, explain: { en: 'The JVM looks for public static void main with a String array parameter; all four words and the parameter are required.', kn: 'JVM ಹುಡುಕುವುದು public static void main ಮತ್ತು String ಅರೇ ಪ್ಯಾರಾಮೀಟರ್; ನಾಲ್ಕೂ ಪದಗಳು ಮತ್ತು ಪ್ಯಾರಾಮೀಟರ್ ಕಡ್ಡಾಯ.' }, tag: 'main' },
        ],
      },
      exercises: [
        { prompt: 'Write a complete Java program that prints your name on the first line and your city on the second line.', promptKn: 'ನಿಮ್ಮ ಹೆಸರನ್ನು ಮೊದಲ ಸಾಲಿನಲ್ಲಿ ಮತ್ತು ನಿಮ್ಮ ಊರನ್ನು ಎರಡನೇ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸುವ ಪೂರ್ಣ Java ಪ್ರೋಗ್ರಾಂ ಬರೆಯಿರಿ.', hints: ['Start with public class Main { and the main method.', 'Use one System.out.println per line.'], hintsKn: ['public class Main { ಮತ್ತು main ಮೆಥಡ್‌ನಿಂದ ಆರಂಭಿಸಿ.', 'ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು System.out.println ಬಳಸಿ.'], answer: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Asha");\n        System.out.println("Mysuru");\n    }\n}', explain: 'Inside main, each println prints its string and then starts a new line, so two calls give exactly two lines.', explainKn: 'main ಒಳಗೆ ಪ್ರತಿ println ತನ್ನ ಸ್ಟ್ರಿಂಗ್ ಮುದ್ರಿಸಿ ಹೊಸ ಸಾಲು ಆರಂಭಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಎರಡು ಕರೆಗಳು ನಿಖರವಾಗಿ ಎರಡು ಸಾಲು ಕೊಡುತ್ತವೆ.' },
        { prompt: 'A class was written as `public class Hello` but the file is called Main.java. Rewrite the class line so javac accepts it (keep the main method and one println).', promptKn: 'ಒಂದು ಕ್ಲಾಸ್ `public class Hello` ಎಂದು ಬರೆಯಲಾಗಿದೆ ಆದರೆ ಫೈಲ್ ಹೆಸರು Main.java. javac ಒಪ್ಪುವಂತೆ ಕ್ಲಾಸ್ ಸಾಲನ್ನು ಸರಿಪಡಿಸಿ (main ಮೆಥಡ್ ಮತ್ತು ಒಂದು println ಇಟ್ಟುಕೊಳ್ಳಿ).', hints: ['A public class must match the file name exactly.', 'Change the class name, not the file name, to Main.'], hintsKn: ['public ಕ್ಲಾಸ್ ಫೈಲ್ ಹೆಸರಿಗೆ ನಿಖರವಾಗಿ ಹೊಂದಬೇಕು.', 'ಫೈಲ್ ಹೆಸರಲ್ಲ, ಕ್ಲಾಸ್ ಹೆಸರನ್ನು Main ಆಗಿ ಬದಲಿಸಿ.'], answer: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Fixed");\n    }\n}', explain: 'Renaming the class to Main makes the public class name equal to the file name Main.java, which is exactly what javac checks.', explainKn: 'ಕ್ಲಾಸ್ ಹೆಸರನ್ನು Main ಆಗಿ ಬದಲಿಸಿದರೆ public ಕ್ಲಾಸ್ ಹೆಸರು Main.java ಫೈಲ್ ಹೆಸರಿಗೆ ಸಮಾನವಾಗುತ್ತದೆ; javac ಪರಿಶೀಲಿಸುವುದೇ ಅದನ್ನು.' },
      ],
      problems: [
        {
          slug: 'java-m1-greeting', kind: 'GUIDED', title: 'Personal greeting', titleKn: 'ವೈಯಕ್ತಿಕ ಶುಭಾಶಯ', difficulty: 'EASY',
          statement: 'Read one name from the input. Print two lines:\n\nHello, <name>!\nWelcome to Java.',
          statementKn: 'ಇನ್‌ಪುಟ್‌ನಿಂದ ಒಂದು ಹೆಸರು ಓದಿ. ಎರಡು ಸಾಲುಗಳನ್ನು ಮುದ್ರಿಸಿ:\n\nHello, <name>!\nWelcome to Java.',
          inputFormat: 'One line: a single name without spaces.',
          outputFormat: 'Two lines exactly as shown, with a comma and an exclamation mark on the first line.',
          constraints: '1 <= length of name <= 30',
          examples: [{ input: 'Asha', output: 'Hello, Asha!\nWelcome to Java.', explanation: 'The name is placed between "Hello, " and "!".' }],
          tests: [
            { input: 'Ravi', output: 'Hello, Ravi!\nWelcome to Java.' },
            { input: 'Monster', output: 'Hello, Monster!\nWelcome to Java.' },
          ],
          hints: ['Read the name with sc.next() and store it in a String variable.', 'Join text with + : "Hello, " + name + "!"', 'Print the second line with its own System.out.println call.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        // print the two lines here
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        System.out.println("Hello, " + name + "!");
        System.out.println("Welcome to Java.");
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-word-three-times', kind: 'LOGIC', title: 'Word three times', titleKn: 'ಪದವನ್ನು ಮೂರು ಬಾರಿ', difficulty: 'EASY',
          statement: 'Read one word. Print it three times, each copy on its own line.',
          statementKn: 'ಒಂದು ಪದವನ್ನು ಓದಿ. ಅದನ್ನು ಮೂರು ಬಾರಿ, ಪ್ರತಿ ಪ್ರತಿಯೂ ತನ್ನದೇ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸಿ.',
          inputFormat: 'One line: a single word.',
          outputFormat: 'Three lines, each containing the word.',
          constraints: '1 <= length of word <= 20',
          examples: [{ input: 'java', output: 'java\njava\njava' }],
          tests: [
            { input: 'go', output: 'go\ngo\ngo' },
            { input: 'Monster', output: 'Monster\nMonster\nMonster' },
          ],
          hints: ['You already know how to print one line with System.out.println.', 'Call System.out.println(word) three times.', 'The three lines must be identical.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        // print the word three times
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        System.out.println(word);
        System.out.println(word);
        System.out.println(word);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-student-card', kind: 'LOGIC', title: 'Student card', titleKn: 'ವಿದ್ಯಾರ್ಥಿ ಕಾರ್ಡ್', difficulty: 'EASY',
          statement: 'Read a name and a city. Print a card with three lines:\n\nName: <name>\nCity: <city>\nStatus: ready',
          statementKn: 'ಒಂದು ಹೆಸರು ಮತ್ತು ಊರನ್ನು ಓದಿ. ಮೂರು ಸಾಲಿನ ಕಾರ್ಡ್ ಮುದ್ರಿಸಿ:\n\nName: <name>\nCity: <city>\nStatus: ready',
          inputFormat: 'Line 1: name (one word). Line 2: city (one word).',
          outputFormat: 'Three labelled lines.',
          constraints: 'Both values are non-empty words of at most 20 letters.',
          examples: [{ input: 'Meera\nHubli', output: 'Name: Meera\nCity: Hubli\nStatus: ready' }],
          tests: [
            { input: 'Arjun\nMysuru', output: 'Name: Arjun\nCity: Mysuru\nStatus: ready' },
            { input: 'Kiran\nBelagavi', output: 'Name: Kiran\nCity: Belagavi\nStatus: ready' },
          ],
          hints: ['Read two values: String name = sc.next(); then String city = sc.next();', 'Every label ends with a colon and a space.', 'The last line is fixed text and uses no variable.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        String city = sc.next();
        // print the three lines
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.next();
        String city = sc.next();
        System.out.println("Name: " + name);
        System.out.println("City: " + city);
        System.out.println("Status: ready");
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-arrow-banner', kind: 'LOGIC', title: 'Arrow banner', titleKn: 'ಬಾಣದ ಬ್ಯಾನರ್', difficulty: 'MEDIUM',
          statement: 'Read two words a and b. Print a single line in the form: a -> b -> a\n\nFor example, if a is "learn" and b is "build", print: learn -> build -> learn',
          statementKn: 'ಎರಡು ಪದಗಳು a ಮತ್ತು b ಓದಿ. ಒಂದೇ ಸಾಲಿನಲ್ಲಿ a -> b -> a ರೂಪದಲ್ಲಿ ಮುದ್ರಿಸಿ.\n\nಉದಾಹರಣೆ: a = "learn" ಮತ್ತು b = "build" ಆದರೆ: learn -> build -> learn',
          inputFormat: 'Line 1: first word. Line 2: second word.',
          outputFormat: 'One line: a, space, ->, space, b, space, ->, space, a',
          constraints: '1 <= length of each word <= 15',
          examples: [{ input: 'learn\nbuild', output: 'learn -> build -> learn' }],
          tests: [
            { input: 'read\ncode', output: 'read -> code -> read' },
            { input: 'x\ny', output: 'x -> y -> x' },
          ],
          hints: ['Build the whole line as one String and print it once.', 'You can use the same variable twice in one expression.', 'a + " -> " + b + " -> " + a'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next();
        String b = sc.next();
        // build and print the banner line
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next();
        String b = sc.next();
        System.out.println(a + " -> " + b + " -> " + a);
        sc.close();
    }
}`,
        },
      ],
    },
    // ------------------------------------------------------------------ 2
    {
      status: 'PUBLISHED',
      slug: 'variables-and-types',
      module: 1,
      title: 'Variables, Primitive Types & Casting',
      titleKn: 'ವೇರಿಯೇಬಲ್, ಪ್ರಿಮಿಟಿವ್ ಟೈಪ್ ಮತ್ತು ಕಾಸ್ಟಿಂಗ್',
      summary: 'Declare the eight primitive types, use String as an object, lock values with final, and convert between types with widening and narrowing casts.',
      summaryKn: 'ಎಂಟು ಪ್ರಿಮಿಟಿವ್ ಟೈಪ್‌ಗಳನ್ನು ಘೋಷಿಸಿ, String ಅನ್ನು ಆಬ್ಜೆಕ್ಟ್ ಆಗಿ ಬಳಸಿ, final ನಿಂದ ಮೌಲ್ಯ ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ವಿಡನಿಂಗ್ ಹಾಗೂ ನ್ಯಾರೋಯಿಂಗ್ ಕಾಸ್ಟ್‌ನಿಂದ ಟೈಪ್ ಬದಲಿಸಿ.',
      minutes: 16,
      xp: 110,
      concept: {
        en: {
          what: 'A Java variable is a named box with a fixed type. You declare the type before the name — `int score = 10;` — and Java never lets that box hold anything else. There are eight primitives: byte (8-bit whole number), short (16), int (32), long (64), float (32-bit decimal), double (64-bit decimal), char (one UTF-16 character) and boolean (true/false). Everything else, String included, is an object, stored as a reference to memory.',
          why: 'The compiler catches type mistakes before the program ever runs. That is why Java programs rarely crash from "text where a number was expected": if the types do not line up, javac refuses to build the class and tells you the line. You trade a little typing for a lot of safety.',
          real: 'An ATM keeps `double balance`, `long accountNumber`, `char branchCode`, `boolean frozen`. A game keeps `int lives`, `long experience`, `float speed`. Choosing int for money would silently lose paise, which is exactly the class of bug static typing is designed to prevent.',
          how: 'Declaration form: `type name = value;`. Pick int for counts, long for large ids and timestamps (write the L suffix: 5000000000L), double for prices and measurements, char for one letter in single quotes, boolean for flags. `final` freezes a value: `final double GST = 0.18;`. Widening (int → long → double) happens automatically because nothing is lost; narrowing (double → int) needs a cast `(int) rating` and simply drops the digits after the point. `var` lets the compiler infer the type of a local variable: `var total = 250;` is an int, but it only works when the variable is initialised in the same statement. Fields you never initialise get default values: 0, 0L, 0.0f, 0.0, false, a char with code 0, and null for objects.',
          rules: [
            'Declare the type before the name and assign a compatible value in the same statement: `int marks = 95;`.',
            'char takes single quotes with exactly one character (\'A\'); String takes double quotes ("Asha"). They are different types.',
            'Use camelCase for variables (totalMarks) and UPPER_SNAKE_CASE for constants (MAX_USERS).',
            'final makes a variable read-only: any second assignment is a compile-time error.',
            'Widening int → long → double is automatic; narrowing double → int needs a cast and truncates the fraction.',
            'var works only for local variables that are initialised where they are declared.',
          ],
          mistakes: [
            'int price = 49.99; — javac reports incompatible types: possible lossy conversion from double to int. Use double, or cast explicitly: (int) 49.99.',
            'String grade = \'A\'; — single quotes make a char, not a String. Use "A" for text and \'A\' for a single character.',
            'Re-assigning a constant: final int MAX = 5; MAX = 7; → cannot assign a value to final variable MAX.',
          ],
        },
        kn: {
          what: 'Java ವೇರಿಯೇಬಲ್ ಎಂದರೆ ನಿಗದಿತ ಟೈಪ್ ಇರುವ ಹೆಸರಿನ ಪೆಟ್ಟಿಗೆ. ಹೆಸರಿಗೂ ಮೊದಲು ಟೈಪ್ ಘೋಷಿಸುತ್ತೀರಿ — `int score = 10;` — ಮತ್ತು ಆ ಪೆಟ್ಟಿಗೆ ಬೇರೆ ಏನನ್ನೂ ಇಡಲು Java ಬಿಡುವುದಿಲ್ಲ. ಎಂಟು ಪ್ರಿಮಿಟಿವ್‌ಗಳಿವೆ: byte (8-ಬಿಟ್ ಪೂರ್ಣಾಂಕ), short (16), int (32), long (64), float (32-ಬಿಟ್ ದಶಮಾಂಶ), double (64-ಬಿಟ್ ದಶಮಾಂಶ), char (ಒಂದು UTF-16 ಅಕ್ಷರ) ಮತ್ತು boolean (true/false). ಉಳಿದೆಲ್ಲವೂ, String ಸೇರಿದಂತೆ, ಆಬ್ಜೆಕ್ಟ್ — ಮೆಮೊರಿಗೆ ಇರುವ ಸಂಪರ್ಕವಾಗಿ ಡೇಟಾ ಇಡುತ್ತವೆ.',
          why: 'ಪ್ರೋಗ್ರಾಂ ಓಡುವ ಮೊದಲೇ ಕಂಪೈಲರ್ ಟೈಪ್ ತಪ್ಪುಗಳನ್ನು ಹಿಡಿಯುತ್ತದೆ. ಅದಕ್ಕೇ Java ಪ್ರೋಗ್ರಾಂಗಳು "ಸಂಖ್ಯೆ ಬೇಕಿದ್ದಲ್ಲಿ ಪಠ್ಯ ಬಂತು" ಎಂಬ ಕ್ರ್ಯಾಶ್‌ಗಳಿಂದ ಬಹುತೇಕ ತಪ್ಪಿಸಿಕೊಳ್ಳುತ್ತವೆ: ಟೈಪ್‌ಗಳು ಹೊಂದದಿದ್ದರೆ javac ಕ್ಲಾಸ್ ಕಟ್ಟಲೇ ನಿರಾಕರಿಸಿ ಸಾಲಿನ ಸಂಖ್ಯೆ ಹೇಳುತ್ತದೆ. ಸ್ವಲ್ಪ ಹೆಚ್ಚು ಬರವಣಿಗೆ ಕೊಟ್ಟು ಬಹಳಷ್ಟು ಸುರಕ್ಷತೆ ಪಡೆಯುತ್ತೀರಿ.',
          real: 'ATM `double balance`, `long accountNumber`, `char branchCode`, `boolean frozen` ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ಆಟ `int lives`, `long experience`, `float speed` ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ಹಣಕ್ಕೆ int ಬಳಸಿದರೆ ಪೈಸೆಗಳು ಸದ್ದಿಲ್ಲದೆ ಕಳೆದುಹೋಗುತ್ತವೆ — ಸ್ಟ್ಯಾಟಿಕ್ ಟೈಪಿಂಗ್ ತಡೆಯಲು ಮಾಡಿದ್ದೇ ಇಂತಹ ಬಗೆಯ ಬಗ್‌ಗಳನ್ನು.',
          how: 'ಘೋಷಣೆ: `type name = value;`. ಎಣಿಕೆಗೆ int, ದೊಡ್ಡ ಐಡಿ ಮತ್ತು ಟೈಮ್‌ಸ್ಟ್ಯಾಂಪ್‌ಗೆ long (L ಸೇರಿಸಿ: 5000000000L), ಬೆಲೆ ಮತ್ತು ಅಳತೆಗೆ double, ಒಂದು ಅಕ್ಷರಕ್ಕೆ ಒಂದೇ ಉಲ್ಲೇಖದ char, ಸ್ಥಿತಿಗೆ boolean. `final` ಮೌಲ್ಯವನ್ನು ಲಾಕ್ ಮಾಡುತ್ತದೆ: `final double GST = 0.18;`. ವಿಡನಿಂಗ್ (int → long → double) ತಾನಾಗಿಯೇ ಆಗುತ್ತದೆ ಏಕೆಂದರೆ ಏನೂ ಕಳೆದುಹೋಗುವುದಿಲ್ಲ; ನ್ಯಾರೋಯಿಂಗ್ (double → int) ಗೆ ಕಾಸ್ಟ್ ಬೇಕು `(int) rating` ಮತ್ತು ದಶಮಾಂಶದ ನಂತರದ ಅಂಕಿಗಳು ಕಳೆದುಹೋಗುತ್ತವೆ. `var` ಸ್ಥಳೀಯ ವೇರಿಯೇಬಲ್‌ನ ಟೈಪ್ ಕಂಪೈಲರ್‌ಗೆ ಊಹಿಸಲು ಬಿಡುತ್ತದೆ: `var total = 250;` ಒಂದು int, ಆದರೆ ಅದು ಘೋಷಣೆಯಲ್ಲೇ ಮೌಲ್ಯ ಕೊಟ್ಟಾಗ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಮೌಲ್ಯ ಕೊಡದ ಫೀಲ್ಡ್‌ಗಳಿಗೆ ಡೀಫಾಲ್ಟ್ ಸಿಗುತ್ತದೆ: 0, 0L, 0.0f, 0.0, false, ಕೋಡ್ 0 ಇರುವ char ಮತ್ತು ಆಬ್ಜೆಕ್ಟ್‌ಗಳಿಗೆ null.',
          rules: [
            'ಹೆಸರಿಗೂ ಮೊದಲು ಟೈಪ್ ಘೋಷಿಸಿ ಮತ್ತು ಹೊಂದುವ ಮೌಲ್ಯ ಕೊಡಿ: `int marks = 95;`.',
            'char ಗೆ ಒಂದೇ ಉಲ್ಲೇಖ ಮತ್ತು ನಿಖರವಾಗಿ ಒಂದು ಅಕ್ಷರ (\'A\'); String ಗೆ ಡಬಲ್ ಉಲ್ಲೇಖ ("Asha"). ಇವು ಬೇರೆ ಬೇರೆ ಟೈಪ್.',
            'ವೇರಿಯೇಬಲ್‌ಗೆ camelCase (totalMarks) ಮತ್ತು ಸ್ಥಿರಾಂಕಕ್ಕೆ UPPER_SNAKE_CASE (MAX_USERS) ಬಳಸಿ.',
            'final ಮಾಡಿದರೆ ವೇರಿಯೇಬಲ್ ಓದಲು ಮಾತ್ರ; ಎರಡನೇ ಬಾರಿ ಮೌಲ್ಯ ಕೊಟ್ಟರೆ ಕಂಪೈಲ್ ದೋಷ.',
            'ವಿಡನಿಂಗ್ int → long → double ತಾನಾಗಿಯೇ ಆಗುತ್ತದೆ; ನ್ಯಾರೋಯಿಂಗ್ double → int ಗೆ ಕಾಸ್ಟ್ ಬೇಕು ಮತ್ತು ದಶಮಾಂಶ ಕಡಿತವಾಗುತ್ತದೆ.',
            'var ಘೋಷಣೆಯಲ್ಲೇ ಮೌಲ್ಯ ಪಡೆದ ಸ್ಥಳೀಯ ವೇರಿಯೇಬಲ್‌ಗಳಿಗೆ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
          ],
          mistakes: [
            'int price = 49.99; — javac ಹೇಳುತ್ತದೆ: incompatible types: possible lossy conversion from double to int. double ಬಳಸಿ ಅಥವಾ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಸ್ಟ್ ಮಾಡಿ: (int) 49.99.',
            'String grade = \'A\'; — ಒಂದೇ ಉಲ್ಲೇಖ char ಮಾಡುತ್ತದೆ, String ಅಲ್ಲ. ಪಠ್ಯಕ್ಕೆ "A", ಒಂದು ಅಕ್ಷರಕ್ಕೆ \'A\'.',
            'ಸ್ಥಿರಾಂಕಕ್ಕೆ ಮತ್ತೆ ಮೌಲ್ಯ ಕೊಡುವುದು: final int MAX = 5; MAX = 7; → cannot assign a value to final variable MAX.',
          ],
        },
      },
      visual: {
        type: 'variables',
        title: 'Every box has a name, a type and a value',
        titleKn: 'ಪ್ರತಿ ಪೆಟ್ಟಿಗೆಗೂ ಹೆಸರು, ಟೈಪ್ ಮತ್ತು ಮೌಲ್ಯ ಇರುತ್ತದೆ',
        steps: [
          { label: 'Declare with a type', labelKn: 'ಟೈಪ್ ಜೊತೆ ಘೋಷಿಸಿ', detail: 'int totalMarks = 450; creates a 32-bit box named totalMarks holding 450.', detailKn: 'int totalMarks = 450; ಎಂಬುದು totalMarks ಹೆಸರಿನ 32-ಬಿಟ್ ಪೆಟ್ಟಿಗೆ ಸೃಷ್ಟಿಸಿ 450 ಇಡುತ್ತದೆ.', values: ['int totalMarks = 450', 'double percentage', 'char grade', 'final int TOTAL_SUBJECTS = 5'], highlight: [0] },
          { label: 'Mix types in an expression', labelKn: 'ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಿಶ್ರಣ', detail: 'totalMarks / 5.0 divides an int by a double, so the result is a double: 90.0 fits the double box percentage.', detailKn: 'totalMarks / 5.0 ಒಂದು int ಅನ್ನು double ನಿಂದ ಭಾಗಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಫಲಿತಾಂಶ double: 90.0 ಎಂಬುದು double ಪೆಟ್ಟಿಗೆ percentage ಗೆ ಹೊಂದುತ್ತದೆ.', values: ['int totalMarks = 450', 'double percentage = 90.0', 'char grade', 'final int TOTAL_SUBJECTS = 5'], highlight: [1] },
          { label: 'Narrow with a cast', labelKn: 'ಕಾಸ್ಟ್‌ನಿಂದ ಕಿರಿದಾಗಿಸಿ', detail: '(int) percentage throws away the .0 and gives 90. Without the cast, int whole = percentage; does not compile.', detailKn: '(int) percentage .0 ಅನ್ನು ಬಿಸಾಡಿ 90 ಕೊಡುತ್ತದೆ. ಕಾಸ್ಟ್ ಇಲ್ಲದೆ int whole = percentage; ಕಂಪೈಲ್ ಆಗುವುದೇ ಇಲ್ಲ.', values: ['int totalMarks = 450', 'double percentage = 90.0', 'char grade = \'A\'', 'final int TOTAL_SUBJECTS = 5'], highlight: [2] },
          { label: 'Freeze a constant', labelKn: 'ಸ್ಥಿರಾಂಕವನ್ನು ಲಾಕ್ ಮಾಡಿ', detail: 'final int TOTAL_SUBJECTS = 5; can be read anywhere below but never assigned again — the compiler enforces it.', detailKn: 'final int TOTAL_SUBJECTS = 5; ಕೆಳಗೆ ಎಲ್ಲೆಡೆ ಓದಬಹುದು ಆದರೆ ಮತ್ತೆ ಮೌಲ್ಯ ಕೊಡಲಾಗದು — ಕಂಪೈಲರ್ ಅದನ್ನು ಜಾರಿಗೆ ತರುತ್ತದೆ.', values: ['int totalMarks = 450', 'double percentage = 90.0', 'char grade = \'A\'', 'final int TOTAL_SUBJECTS = 5'], highlight: [3] },
        ],
      },
      code: {
        syntax: `int count = 10;                  // 32-bit whole number
long views = 5000000000L;         // 64-bit whole number, needs the L suffix
double price = 99.95;             // 64-bit decimal number
float speed = 12.5f;              // 32-bit decimal, needs the f suffix
char grade = 'A';                 // exactly one character, single quotes
boolean ok = true;                // true or false
final int MAX = 100;              // constant: cannot be reassigned
double avg = (double) total / count;   // cast to force decimal division
var total = 250;                  // local variable, type inferred as int`,
        code: `public class Main {
    public static void main(String[] args) {
        int totalMarks = 450;
        double percentage = totalMarks / 5.0;
        char grade = 'A';
        boolean passed = percentage >= 40;
        final int TOTAL_SUBJECTS = 5;
        System.out.println("Total: " + totalMarks);
        System.out.printf("Percentage: %.2f\\n", percentage);
        System.out.println("Grade: " + grade);
        System.out.println("Passed: " + passed);
        System.out.println("Subjects: " + TOTAL_SUBJECTS);
    }
}`,
        stdin: '',
        output: 'Total: 450\nPercentage: 90.00\nGrade: A\nPassed: true\nSubjects: 5',
        explain: [
          { line: 1, en: 'Declares the class Main; the file is Main.java.', kn: 'Main ಕ್ಲಾಸ್ ಘೋಷಿಸುತ್ತದೆ; ಫೈಲ್ Main.java.' },
          { line: 2, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 3, en: 'An int variable: 32 bits, whole numbers only.', kn: 'int ವೇರಿಯೇಬಲ್: 32 ಬಿಟ್, ಪೂರ್ಣಾಂಕ ಮಾತ್ರ.' },
          { line: 4, en: 'totalMarks / 5.0 promotes the int to double, so no digit is lost: 450 / 5.0 is 90.0. Dividing by 5 (both ints) would give 90 as an int and lose any remainder.', kn: 'totalMarks / 5.0 int ಅನ್ನು double ಆಗಿ ಉನ್ನತಿಗೊಳಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಅಂಕಿ ಕಳೆಯುವುದಿಲ್ಲ: 450 / 5.0 = 90.0. 5 ನಿಂದ ಭಾಗಿಸಿದರೆ (ಎರಡೂ int) 90 ಎಂಬ int ಸಿಗುತ್ತಿತ್ತು ಮತ್ತು ಶೇಷ ಕಳೆದುಹೋಗುತ್ತಿತ್ತು.' },
          { line: 5, en: 'A char holds one character in single quotes. Note the uppercase A.', kn: 'char ಒಂದೇ ಉಲ್ಲೇಖದಲ್ಲಿ ಒಂದು ಅಕ್ಷರ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ದೊಡ್ಡ ಅಕ್ಷರ A ಗಮನಿಸಿ.' },
          { line: 6, en: 'Comparing a double with an int is fine: 90.0 >= 40 is true, and the boolean box passed stores true.', kn: 'double ಅನ್ನು int ಜೊತೆ ಹೋಲಿಸಬಹುದು: 90.0 >= 40 ನಿಜ, ಆದ್ದರಿಂದ boolean ಪೆಟ್ಟಿಗೆ passed ನಲ್ಲಿ true ಇರುತ್ತದೆ.' },
          { line: 7, en: 'final marks TOTAL_SUBJECTS as a constant. Re-assigning it later would not compile.', kn: 'final ಎಂಬುದು TOTAL_SUBJECTS ಅನ್ನು ಸ್ಥಿರಾಂಕವಾಗಿ ಗುರುತಿಸುತ್ತದೆ. ಮತ್ತೆ ಮೌಲ್ಯ ಕೊಟ್ಟರೆ ಕಂಪೈಲ್ ಆಗುವುದಿಲ್ಲ.' },
          { line: 8, en: 'String concatenation with + converts the int to text: "Total: " + 450 → Total: 450.', kn: 'plus (+) ಚಿಹ್ನೆಯಿಂದ ಸ್ಟ್ರಿಂಗ್ ಜೋಡಣೆ int ಅನ್ನು ಪಠ್ಯಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ: "Total: " + 450 → Total: 450.' },
          { line: 9, en: 'printf prints the double with exactly two digits after the point: 90.00. Use \\n (not %n) when you want a plain newline character.', kn: 'printf double ಅನ್ನು ದಶಮಾಂಶದ ನಂತರ ನಿಖರವಾಗಿ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ ಮುದ್ರಿಸುತ್ತದೆ: 90.00. ಸಾಮಾನ್ಯ ಹೊಸ ಸಾಲಿಗೆ \\n ಬಳಸಿ (%n ಅಲ್ಲ).' },
          { line: 10, en: 'A char in a String concatenation is appended as text: Grade: A.', kn: 'ಸ್ಟ್ರಿಂಗ್ ಜೋಡಣೆಯಲ್ಲಿ char ಪಠ್ಯವಾಗಿ ಸೇರುತ್ತದೆ: Grade: A.' },
          { line: 11, en: 'A boolean prints as the word true or false.', kn: 'boolean ಎಂಬುದು true ಅಥವಾ false ಎಂಬ ಪದವಾಗಿ ಮುದ್ರಣವಾಗುತ್ತದೆ.' },
          { line: 12, en: 'The constant is read like any other int: 5.', kn: 'ಸ್ಥಿರಾಂಕವೂ ಉಳಿದ int ನಂತೆಯೇ ಓದುತ್ತದೆ: 5.' },
          { line: 13, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 14, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        execution: [
          { en: 'javac checks every type. totalMarks / 5.0 is an int divided by a double, so the result type is double — no cast needed.', kn: 'javac ಪ್ರತಿ ಟೈಪ್ ಪರಿಶೀಲಿಸುತ್ತದೆ. totalMarks / 5.0 ಎಂದರೆ int ಅನ್ನು double ನಿಂದ ಭಾಗಿಸುವುದು, ಆದ್ದರಿಂದ ಫಲಿತಾಂಶದ ಟೈಪ್ double — ಕಾಸ್ಟ್ ಬೇಕಿಲ್ಲ.' },
          { en: 'At runtime the four primitive boxes are created on the stack; percentage receives 90.0.', kn: 'ರನ್ ಟೈಮ್‌ನಲ್ಲಿ ನಾಲ್ಕು ಪ್ರಿಮಿಟಿವ್ ಪೆಟ್ಟಿಗೆಗಳು ಸ್ಟ್ಯಾಕ್‌ನಲ್ಲಿ ಸೃಷ್ಟಿಯಾಗುತ್ತವೆ; percentage ಗೆ 90.0 ಸಿಗುತ್ತದೆ.' },
          { en: 'percentage >= 40 evaluates to true, so the boolean passed holds true.', kn: 'percentage >= 40 ಎಂಬುದು true ಎಂದು ಲೆಕ್ಕವಾಗಿ boolean passed ನಲ್ಲಿ true ಇರುತ್ತದೆ.' },
          { en: 'The five print statements run in order: Total: 450, Percentage: 90.00, Grade: A, Passed: true, Subjects: 5.', kn: 'ಐದು ಮುದ್ರಣ ಸೂಚನೆಗಳು ಕ್ರಮವಾಗಿ ಓಡುತ್ತವೆ: Total: 450, Percentage: 90.00, Grade: A, Passed: true, Subjects: 5.' },
        ],
        mistakes: [
          { bad: 'int price = 49.99;', good: 'double price = 49.99;\n// or: int rupees = (int) 49.99;', en: 'A double literal cannot fit into an int box. javac refuses to compile and says "possible lossy conversion from double to int".', kn: 'double ಲಿಟರಲ್ int ಪೆಟ್ಟಿಗೆಗೆ ಹೊಂದುವುದಿಲ್ಲ. javac ಕಂಪೈಲ್ ಮಾಡದೆ "possible lossy conversion from double to int" ಎನ್ನುತ್ತದೆ.' },
          { bad: 'String grade = \'A\';', good: 'char grade = \'A\';\nString section = "A";', en: 'Single quotes create a char (a primitive); a String needs double quotes.', kn: 'ಒಂದೇ ಉಲ್ಲೇಖ char (ಪ್ರಿಮಿಟಿವ್) ಸೃಷ್ಟಿಸುತ್ತದೆ; String ಗೆ ಡಬಲ್ ಉಲ್ಲೇಖ ಬೇಕು.' },
          { bad: 'final int MAX = 5;\nMAX = 7;', good: 'final int MAX = 5;\nint next = MAX + 2;', en: 'A final variable can be assigned only once, where it is declared.', kn: 'final ವೇರಿಯೇಬಲ್‌ಗೆ ಘೋಷಣೆಯಲ್ಲಿ ಒಮ್ಮೆ ಮಾತ್ರ ಮೌಲ್ಯ ಕೊಡಬಹುದು.' },
        ],
        debug: { en: 'Type errors are always compile-time: javac prints the line and a message such as "incompatible types: possible lossy conversion from double to int" or "cannot find symbol: variable scor". Read the line number, look at both sides of =, and check that the literal type matches the declared type. If the numbers look wrong but it compiles, print the value right after the assignment with System.out.println to see what the box really holds.', kn: 'ಟೈಪ್ ದೋಷಗಳು ಯಾವಾಗಲೂ ಕಂಪೈಲ್-ಟೈಮ್: javac ಸಾಲಿನ ಸಂಖ್ಯೆ ಮತ್ತು "incompatible types: possible lossy conversion from double to int" ಅಥವಾ "cannot find symbol: variable scor" ಎಂಬ ಸಂದೇಶ ಕೊಡುತ್ತದೆ. ಸಾಲಿನ ಸಂಖ್ಯೆ ನೋಡಿ, = ನ ಎರಡೂ ಬದಿ ಪರಿಶೀಲಿಸಿ, ಲಿಟರಲ್‌ನ ಟೈಪ್ ಘೋಷಿಸಿದ ಟೈಪ್‌ಗೆ ಹೊಂದುತ್ತದೆಯೇ ನೋಡಿ. ಕಂಪೈಲ್ ಆಗಿ ಸಂಖ್ಯೆ ತಪ್ಪಿದ್ದರೆ ನಿಯೋಜನೆಯ ನಂತರ System.out.println ಇಟ್ಟು ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ನಿಜವಾಗಿ ಏನಿದೆ ಎಂದು ನೋಡಿ.' },
        tryIt: { en: 'Change line 4 to `double percentage = totalMarks / 5;` and predict the output before running (the answer is 90.00, because the division happens as int and the remainder is lost). Then add `var bonus = 12.5;` and print bonus + 1.', kn: '4ನೇ ಸಾಲನ್ನು `double percentage = totalMarks / 5;` ಆಗಿ ಬದಲಿಸಿ, ಓಡಿಸುವ ಮೊದಲು ಔಟ್‌ಪುಟ್ ಊಹಿಸಿ (ಉತ್ತರ 90.00, ಏಕೆಂದರೆ ಭಾಗಾಕಾರ int ಆಗಿಯೇ ನಡೆದು ಶೇಷ ಕಳೆದುಹೋಗುತ್ತದೆ). ನಂತರ `var bonus = 12.5;` ಸೇರಿಸಿ bonus + 1 ಮುದ್ರಿಸಿ.' },
      },
      teacher: {
        problem: { en: 'Read two integers a and b, then swap their values using a third variable named temp. Print a and b separated by a single space.', kn: 'ಎರಡು ಪೂರ್ಣಾಂಕಗಳು a ಮತ್ತು b ಓದಿ, temp ಎಂಬ ಮೂರನೇ ವೇರಿಯೇಬಲ್ ಬಳಸಿ ಅವುಗಳ ಮೌಲ್ಯಗಳನ್ನು ಬದಲಿಸಿ. a ಮತ್ತು b ಅನ್ನು ಒಂದು ಸ್ಪೇಸ್‌ನಿಂದ ಬೇರ್ಪಡಿಸಿ ಮುದ್ರಿಸಿ.' },
        inputExample: '3 7',
        outputExample: '7 3',
        thinking: [
          { title: 'Spot the trap', titleKn: 'ಮೋಸದ ಹಂತ ಗುರುತಿಸಿ', en: 'If I write a = b first, the old value of a is lost: b is 7 and both boxes end up holding 7.', kn: 'a = b ಎಂದು ಮೊದಲು ಬರೆದರೆ a ಯ ಹಳೆಯ ಮೌಲ್ಯ ಕಳೆದುಹೋಗುತ್ತದೆ: b 7 ಆಗಿ ಎರಡೂ ಪೆಟ್ಟಿಗೆಗಳಲ್ಲಿ 7 ಉಳಿಯುತ್ತದೆ.' },
          { title: 'Save one value', titleKn: 'ಒಂದು ಮೌಲ್ಯ ಉಳಿಸಿ', en: 'Copy a into temp first: int temp = a;. Now a is free to receive the value of b.', kn: 'a ಯ ಮೌಲ್ಯವನ್ನು ಮೊದಲು temp ಗೆ ನಕಲಿಸಿ: int temp = a;. ಈಗ a ಯಲ್ಲಿ b ಯ ಮೌಲ್ಯ ಇಡಬಹುದು.' },
          { title: 'Complete and verify', titleKn: 'ಪೂರ್ಣಗೊಳಿಸಿ ಪರಿಶೀಲಿಸಿ', en: 'a = b; then b = temp;. Trace with 3 and 7: temp=3, a=7, b=3 → the output is 7 3.', kn: 'a = b; ನಂತರ b = temp;. 3 ಮತ್ತು 7 ಜೊತೆ ಟ್ರೇಸ್: temp=3, a=7, b=3 → ಔಟ್‌ಪುಟ್ 7 3.' },
        ],
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        int temp = a;
        a = b;
        b = temp;
        System.out.println(a + " " + b);
        sc.close();
    }
}`,
        stdin: '3 7',
        expected: '7 3',
        explain: [
          { line: 1, en: 'Imports the Scanner class so the program can read keyboard input.', kn: 'ಕೀಬೋರ್ಡ್ ಇನ್‌ಪುಟ್ ಓದಲು Scanner ಕ್ಲಾಸ್ ಇಂಪೋರ್ಟ್ ಮಾಡುತ್ತದೆ.' },
          { line: 2, en: 'Blank line for readability.', kn: 'ಓದಲು ಸುಲಭವಾಗಲು ಖಾಲಿ ಸಾಲು.' },
          { line: 3, en: 'The public class must be named Main because the file is Main.java.', kn: 'ಫೈಲ್ Main.java ಆಗಿರುವುದರಿಂದ public ಕ್ಲಾಸ್ Main ಆಗಿರಬೇಕು.' },
          { line: 4, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 5, en: 'Creates one Scanner over System.in — the standard input stream.', kn: 'System.in — ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ ಸ್ಟ್ರೀಮ್ — ಮೇಲೆ ಒಂದು Scanner ಸೃಷ್ಟಿಸುತ್ತದೆ.' },
          { line: 6, en: 'nextInt() skips whitespace and reads the first whole number (3) into the int box a.', kn: 'nextInt() ಸ್ಪೇಸ್‌ಗಳನ್ನು ದಾಟಿ ಮೊದಲ ಪೂರ್ಣಾಂಕ (3) ಅನ್ನು int ಪೆಟ್ಟಿಗೆ a ಗೆ ಓದುತ್ತದೆ.' },
          { line: 7, en: 'The second nextInt() reads the next whole number (7) into b.', kn: 'ಎರಡನೇ nextInt() ಮುಂದಿನ ಪೂರ್ಣಾಂಕ (7) ಅನ್ನು b ಗೆ ಓದುತ್ತದೆ.' },
          { line: 8, en: 'temp takes a copy of 3. This is the backup that makes the swap possible.', kn: 'temp ಗೆ 3 ರ ನಕಲು ಸಿಗುತ್ತದೆ. ಸ್ವಾಪ್ ಸಾಧ್ಯವಾಗಿಸುವ ಬ್ಯಾಕಪ್ ಇದೇ.' },
          { line: 9, en: 'a now holds 7; the original 3 survives only in temp.', kn: 'a ಈಗ 7 ಹಿಡಿದಿದೆ; ಮೂಲ 3 ಉಳಿದಿರುವುದು temp ನಲ್ಲಿ ಮಾತ್ರ.' },
          { line: 10, en: 'b receives the saved 3. Both boxes now hold each other\'s old value.', kn: 'b ಉಳಿಸಿಟ್ಟ 3 ಅನ್ನು ಪಡೆಯುತ್ತದೆ. ಈಗ ಎರಡೂ ಪೆಟ್ಟಿಗೆಗಳು ಪರಸ್ಪರ ಹಳೆಯ ಮೌಲ್ಯ ಹಿಡಿದಿವೆ.' },
          { line: 11, en: 'a + " " + b concatenates int, a space and int into one String: "7 3".', kn: 'a + " " + b int, ಸ್ಪೇಸ್ ಮತ್ತು int ಅನ್ನು ಒಂದು ಸ್ಟ್ರಿಂಗ್ ಆಗಿ ಜೋಡಿಸುತ್ತದೆ: "7 3".' },
          { line: 12, en: 'Closes the Scanner, releasing System.in.', kn: 'Scanner ಮುಚ್ಚಿ System.in ಬಿಡುಗಡೆ ಮಾಡುತ್ತದೆ.' },
          { line: 13, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 14, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        verify: { en: 'Compile and run with input 3 7. Expected output is 7 3. If you see 3 7 the swap lines are in the wrong order; if you see 7 7 the temp backup was skipped.', kn: 'ಇನ್‌ಪುಟ್ 3 7 ನೊಂದಿಗೆ ಕಂಪೈಲ್ ಮಾಡಿ ಓಡಿಸಿ. ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ 7 3. 3 7 ಕಂಡರೆ ಸ್ವಾಪ್ ಸಾಲುಗಳ ಕ್ರಮ ತಪ್ಪು; 7 7 ಕಂಡರೆ temp ಬ್ಯಾಕಪ್ ಬಿಟ್ಟಿದ್ದೀರಿ.' },
        why: { en: 'Primitive variables hold a value, not a shared reference, so each assignment copies. Because a = b overwrites, the first value must be copied into temp before a is touched. Three assignments, three boxes, no data lost.', kn: 'ಪ್ರಿಮಿಟಿವ್ ವೇರಿಯೇಬಲ್‌ಗಳು ಮೌಲ್ಯವನ್ನು ಹಿಡಿಯುತ್ತವೆ, ಹಂಚಿಕೊಂಡ ಸಂಪರ್ಕವನ್ನಲ್ಲ, ಆದ್ದರಿಂದ ಪ್ರತಿ ನಿಯೋಜನೆ ನಕಲು ಮಾಡುತ್ತದೆ. a = b ಅನ್ನು ಅಳಿಸಿಬಿಡುವುದರಿಂದ a ಮೈ ಮುಟ್ಟುವ ಮೊದಲು ಮೊದಲ ಮೌಲ್ಯವನ್ನು temp ಗೆ ನಕಲಿಸಬೇಕು. ಮೂರು ನಿಯೋಜನೆ, ಮೂರು ಪೆಟ್ಟಿಗೆ, ಡೇಟಾ ಕಳೆದುಹೋಗಿಲ್ಲ.' },
        check: {
          question: { en: 'What goes wrong with `a = b; b = a;` instead of using temp?', kn: 'temp ಬಳಸುವ ಬದಲು `a = b; b = a;` ಎಂದು ಬರೆದರೆ ಏನು ತಪ್ಪಾಗುತ್ತದೆ?' },
          options: ['After the first line both boxes hold the old b, so the original a is unrecoverable', 'It does not compile because two assignments cannot follow each other', 'It works as long as a and b are int', 'It prints the values in reverse order'],
          optionsKn: ['ಮೊದಲ ಸಾಲಿನ ನಂತರ ಎರಡೂ ಪೆಟ್ಟಿಗೆಗಳಲ್ಲಿ ಹಳೆಯ b ಇರುತ್ತದೆ, ಆದ್ದರಿಂದ ಮೂಲ a ಮರಳಿ ಸಿಗುವುದಿಲ್ಲ', 'ಎರಡು ನಿಯೋಜನೆಗಳು ಸತತವಾಗಿ ಬರದ ಕಾರಣ ಕಂಪೈಲ್ ಆಗುವುದಿಲ್ಲ', 'a ಮತ್ತು b int ಆಗಿದ್ದರೆ ಅದು ಕೆಲಸ ಮಾಡುತ್ತದೆ', 'ಮೌಲ್ಯಗಳನ್ನು ಉಲ್ಟಾ ಕ್ರಮದಲ್ಲಿ ಮುದ್ರಿಸುತ್ತದೆ'],
          answer: 0,
          explain: { en: 'a = b overwrites a with 7; the next line copies that same 7 back into b. Both boxes hold 7 and the original 3 is gone.', kn: 'a = b ಎಂಬುದು a ಯನ್ನು 7 ನಿಂದ ಅಳಿಸುತ್ತದೆ; ಮುಂದಿನ ಸಾಲು ಅದೇ 7 ಅನ್ನು b ಗೆ ಹಾಕುತ್ತದೆ. ಎರಡೂ ಪೆಟ್ಟಿಗೆಗಳಲ್ಲಿ 7 ಉಳಿದು ಮೂಲ 3 ಹೋಗುತ್ತದೆ.' },
        },
      },
      mastery: {
        passPercent: 80,
        questions: [
          { kind: 'MCQ', prompt: { en: 'Which of these is NOT a primitive type in Java?', kn: 'ಇವುಗಳಲ್ಲಿ Java ಪ್ರಿಮಿಟಿವ್ ಟೈಪ್ ಅಲ್ಲದ್ದು ಯಾವುದು?' }, options: ['String', 'int', 'char', 'boolean'], answer: 0, explain: { en: 'String is a class (a reference type). The eight primitives are byte, short, int, long, float, double, char and boolean.', kn: 'String ಒಂದು ಕ್ಲಾಸ್ (ರೆಫರೆನ್ಸ್ ಟೈಪ್). ಎಂಟು ಪ್ರಿಮಿಟಿವ್‌ಗಳು: byte, short, int, long, float, double, char ಮತ್ತು boolean.' }, tag: 'primitives' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed?\nint x = 7;\ndouble y = x;\nSystem.out.println(y);', kn: 'ಏನು ಮುದ್ರಣವಾಗುತ್ತದೆ?\nint x = 7;\ndouble y = x;\nSystem.out.println(y);' }, options: ['7.0', '7', '7.00', 'A compile-time error'], answer: 0, explain: { en: 'Widening int → double is automatic; the value becomes the decimal 7.0 and println prints it as 7.0.', kn: 'int → double ವಿಡನಿಂಗ್ ತಾನಾಗಿಯೇ ಆಗುತ್ತದೆ; ಮೌಲ್ಯ 7.0 ಎಂಬ ದಶಮಾಂಶವಾಗಿ println ಅದನ್ನು 7.0 ಎಂದು ಮುದ್ರಿಸುತ್ತದೆ.' }, tag: 'widening' },
          { kind: 'MCQ', prompt: { en: 'What is the value of (int) 9.87?', kn: '(int) 9.87 ನ ಮೌಲ್ಯ ಏನು?' }, options: ['9', '10', '9.0', 'A compile-time error'], answer: 0, explain: { en: 'A narrowing cast to int truncates towards zero; it never rounds.', kn: 'int ಗೆ ನ್ಯಾರೋಯಿಂಗ್ ಕಾಸ್ಟ್ ಶೂನ್ಯದ ಕಡೆಗೆ ಕಡಿತ ಮಾಡುತ್ತದೆ; ಅದು ಎಂದೂ ರೌಂಡ್ ಮಾಡುವುದಿಲ್ಲ.' }, tag: 'casting' },
          { kind: 'MCQ', prompt: { en: 'Which line declares a constant that cannot be changed later?', kn: 'ನಂತರ ಬದಲಿಸಲಾಗದ ಸ್ಥಿರಾಂಕವನ್ನು ಘೋಷಿಸುವ ಸಾಲು ಯಾವುದು?' }, options: ['final double GST = 0.18;', 'const double GST = 0.18;', 'double GST = const 0.18;', 'fixed double GST = 0.18;'], answer: 0, explain: { en: 'Java uses the final keyword for constants; const is reserved but unused.', kn: 'Java ಸ್ಥಿರಾಂಕಗಳಿಗೆ final ಕೀವರ್ಡ್ ಬಳಸುತ್ತದೆ; const ಮೀಸಲಾಗಿದ್ದರೂ ಬಳಕೆಯಲ್ಲಿಲ್ಲ.' }, tag: 'final' },
          { kind: 'ERROR', prompt: { en: 'What does javac say about `int price = 49.99;`?', kn: '`int price = 49.99;` ಬಗ್ಗೆ javac ಏನು ಹೇಳುತ್ತದೆ?' }, options: ['incompatible types: possible lossy conversion from double to int', 'It compiles and stores 49', 'It compiles and stores 50', 'cannot find symbol: variable price'], answer: 0, explain: { en: 'A double literal needs an explicit cast to become an int; without (int) the compiler refuses and nothing is stored.', kn: 'double ಲಿಟರಲ್ int ಆಗಲು ಸ್ಪಷ್ಟ ಕಾಸ್ಟ್ ಬೇಕು; (int) ಇಲ್ಲದೆ ಕಂಪೈಲರ್ ನಿರಾಕರಿಸುತ್ತದೆ ಮತ್ತು ಏನೂ ಸ್ಟೋರ್ ಆಗುವುದಿಲ್ಲ.' }, tag: 'narrowing' },
        ],
      },
      exercises: [
        { prompt: 'Declare int pages = 320 and double price = 549.5, then print both on one line separated by a single space.', promptKn: 'int pages = 320 ಮತ್ತು double price = 549.5 ಘೋಷಿಸಿ, ನಂತರ ಎರಡನ್ನೂ ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಒಂದು ಸ್ಪೇಸ್‌ನಿಂದ ಬೇರ್ಪಡಿಸಿ ಮುದ್ರಿಸಿ.', hints: ['Declare each variable with its own type on its own line.', 'pages + " " + price builds the line; + with a String converts the numbers to text.'], hintsKn: ['ಪ್ರತಿ ವೇರಿಯೇಬಲ್ ಅನ್ನು ಅದರದೇ ಟೈಪ್ ಜೊತೆ ಪ್ರತ್ಯೇಕ ಸಾಲಿನಲ್ಲಿ ಘೋಷಿಸಿ.', 'pages + " " + price ಸಾಲನ್ನು ಕಟ್ಟುತ್ತದೆ; ಸ್ಟ್ರಿಂಗ್ ಜೊತೆ + ಸಂಖ್ಯೆಗಳನ್ನು ಪಠ್ಯಕ್ಕೆ ಬದಲಿಸುತ್ತದೆ.'], answer: 'int pages = 320;\ndouble price = 549.5;\nSystem.out.println(pages + " " + price);', explain: 'Both pieces of data are stored with the type that fits them, and concatenation turns the numbers into the text 320 549.5.', explainKn: 'ಎರಡೂ ಡೇಟಾ ಅವಕ್ಕೆ ಹೊಂದುವ ಟೈಪ್‌ನಲ್ಲಿ ಇರುತ್ತವೆ ಮತ್ತು ಜೋಡಣೆ ಸಂಖ್ಯೆಗಳನ್ನು 320 549.5 ಎಂಬ ಪಠ್ಯವಾಗಿ ಬದಲಿಸುತ್ತದೆ.' },
        { prompt: 'A rating is stored as double rating = 4.7. Store only its whole-number part in an int named stars and print stars.', promptKn: 'ರೇಟಿಂಗ್ double rating = 4.7 ಎಂದು ಇದೆ. ಅದರ ಪೂರ್ಣಾಂಕ ಭಾಗವನ್ನು ಮಾತ್ರ stars ಎಂಬ int ನಲ್ಲಿ ಇಟ್ಟು stars ಮುದ್ರಿಸಿ.', hints: ['Use a narrowing cast: (int) rating.', 'No cast means javac reports possible lossy conversion.'], hintsKn: ['ನ್ಯಾರೋಯಿಂಗ್ ಕಾಸ್ಟ್ ಬಳಸಿ: (int) rating.', 'ಕಾಸ್ಟ್ ಇಲ್ಲದಿದ್ದರೆ javac possible lossy conversion ಎಂದು ಹೇಳುತ್ತದೆ.'], answer: 'double rating = 4.7;\nint stars = (int) rating;\nSystem.out.println(stars);', explain: 'The cast (int) truncates 4.7 to 4 — narrowing never rounds.', explainKn: 'ಕಾಸ್ಟ್ (int) 4.7 ಅನ್ನು 4 ಆಗಿ ಕಡಿತ ಮಾಡುತ್ತದೆ — ನ್ಯಾರೋಯಿಂಗ್ ಎಂದೂ ರೌಂಡ್ ಮಾಡುವುದಿಲ್ಲ.' },
      ],
      problems: [
        {
          slug: 'java-m1-rectangle', kind: 'GUIDED', title: 'Rectangle area and perimeter', titleKn: 'ಆಯತದ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಸುತ್ತಳತೆ', difficulty: 'EASY',
          statement: 'Read the length and the breadth of a rectangle as integers. Print two lines:\n\nArea: <area>\nPerimeter: <perimeter>\n\nArea = length * breadth, Perimeter = 2 * (length + breadth).',
          statementKn: 'ಆಯತದ ಉದ್ದ ಮತ್ತು ಅಗಲವನ್ನು ಪೂರ್ಣಾಂಕಗಳಾಗಿ ಓದಿ. ಎರಡು ಸಾಲುಗಳನ್ನು ಮುದ್ರಿಸಿ:\n\nArea: <area>\nPerimeter: <perimeter>\n\nArea = length * breadth, Perimeter = 2 * (length + breadth).',
          inputFormat: 'One line: two integers length and breadth separated by a space.',
          outputFormat: 'Two lines, each a label followed by one integer.',
          constraints: '1 <= length, breadth <= 1000',
          examples: [{ input: '5 3', output: 'Area: 15\nPerimeter: 16', explanation: '5 * 3 = 15 and 2 * (5 + 3) = 16.' }],
          tests: [
            { input: '8 4', output: 'Area: 32\nPerimeter: 24' },
            { input: '7 7', output: 'Area: 49\nPerimeter: 28' },
          ],
          hints: ['Declare int length and int breadth and read them with sc.nextInt().', 'Store each answer in its own int variable before printing.', 'The label is text, so concatenate with "Area: " + area.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int length = sc.nextInt();
        int breadth = sc.nextInt();
        // compute and print area and perimeter
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int length = sc.nextInt();
        int breadth = sc.nextInt();
        int area = length * breadth;
        int perimeter = 2 * (length + breadth);
        System.out.println("Area: " + area);
        System.out.println("Perimeter: " + perimeter);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-marks-percentage', kind: 'LOGIC', title: 'Marks percentage', titleKn: 'ಅಂಕಗಳ ಶೇಕಡಾವಾರು', difficulty: 'EASY',
          statement: 'Read the marks obtained and the maximum marks, both integers. Print the percentage as a whole number (ignore the decimal part):\n\nPercentage: <p>\n\nUse p = (obtained * 100) / maximum with integer division.',
          statementKn: 'ಪಡೆದ ಅಂಕಗಳು ಮತ್ತು ಗರಿಷ್ಠ ಅಂಕಗಳನ್ನು ಪೂರ್ಣಾಂಕಗಳಾಗಿ ಓದಿ. ಶೇಕಡಾವಾರು ಅನ್ನು ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿ ಮುದ್ರಿಸಿ (ದಶಮಾಂಶ ಭಾಗ ಬಿಡಿ):\n\nPercentage: <p>\n\np = (obtained * 100) / maximum ಎಂದು ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಬಳಸಿ.',
          inputFormat: 'One line: two integers obtained and maximum separated by a space.',
          outputFormat: 'One line: the label Percentage: followed by one integer.',
          constraints: '0 <= obtained <= maximum <= 1000000, maximum > 0',
          examples: [{ input: '259 300', output: 'Percentage: 86', explanation: '259 * 100 = 25900, and 25900 / 300 = 86 with 100 left over, so the integer part is 86.' }],
          tests: [
            { input: '450 500', output: 'Percentage: 90' },
            { input: '173 200', output: 'Percentage: 86' },
            { input: '1 3', output: 'Percentage: 33' },
          ],
          hints: ['Multiply before dividing: obtained * 100 first.', 'Both operands are int, so / keeps only the whole part.', 'Do not use Math.round — the question asks for the truncated whole number.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int obtained = sc.nextInt();
        int maximum = sc.nextInt();
        // compute the integer percentage and print it
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int obtained = sc.nextInt();
        int maximum = sc.nextInt();
        int percentage = (obtained * 100) / maximum;
        System.out.println("Percentage: " + percentage);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-char-code', kind: 'LOGIC', title: 'Character code', titleKn: 'ಅಕ್ಷರದ ಕೋಡ್', difficulty: 'MEDIUM',
          statement: 'Read one character. Print its numeric character code:\n\nCode: <code>\n\nFor example, A has code 65 and a has code 97.',
          statementKn: 'ಒಂದು ಅಕ್ಷರವನ್ನು ಓದಿ. ಅದರ ಸಂಖ್ಯಾ ಕೋಡ್ ಮುದ್ರಿಸಿ:\n\nCode: <code>\n\nಉದಾಹರಣೆಗೆ A ಗೆ ಕೋಡ್ 65 ಮತ್ತು a ಗೆ 97.',
          inputFormat: 'One line: a single character (a letter or a digit).',
          outputFormat: 'One line: the label Code: followed by an integer.',
          constraints: 'The input is exactly one printable ASCII character.',
          examples: [{ input: 'A', output: 'Code: 65', explanation: 'In Unicode, uppercase A is code point 65.' }],
          tests: [
            { input: 'a', output: 'Code: 97' },
            { input: '0', output: 'Code: 48' },
            { input: 'z', output: 'Code: 122' },
          ],
          hints: ['Scanner has no nextChar(): read a String with sc.next() and take its first character with charAt(0).', 'A char is a 16-bit numeric type, so (int) ch converts it to a number.', 'Printing ch directly would print the letter, not the number — the cast is the whole point.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char ch = sc.next().charAt(0);
        // print the numeric code of ch
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char ch = sc.next().charAt(0);
        System.out.println("Code: " + (int) ch);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-bmi-report', kind: 'LOGIC', title: 'BMI report', titleKn: 'BMI ವರದಿ', difficulty: 'MEDIUM',
          statement: 'Read a weight in kilograms and a height in metres (both decimals). Print the body mass index with two digits after the point:\n\nBMI: <bmi>\n\nBMI = weight / (height * height).',
          statementKn: 'ತೂಕ (ಕಿಲೋಗ್ರಾಂ) ಮತ್ತು ಎತ್ತರ (ಮೀಟರ್) — ಎರಡೂ ದಶಮಾಂಶಗಳನ್ನು — ಓದಿ. ಬಾಡಿ ಮಾಸ್ ಇಂಡೆಕ್ಸ್ ಅನ್ನು ದಶಮಾಂಶದ ನಂತರ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ ಮುದ್ರಿಸಿ:\n\nBMI: <bmi>\n\nBMI = weight / (height * height).',
          inputFormat: 'One line: two decimals weight and height separated by a space.',
          outputFormat: 'One line: the label BMI: followed by a number with exactly two decimals.',
          constraints: '1 <= weight <= 500, 0.5 <= height <= 2.5',
          examples: [{ input: '70 1.75', output: 'BMI: 22.86', explanation: '1.75 * 1.75 = 3.0625 and 70 / 3.0625 = 22.857..., which printf shows as 22.86.' }],
          tests: [
            { input: '60 1.6', output: 'BMI: 23.44' },
            { input: '90 1.8', output: 'BMI: 27.78' },
            { input: '45 1.5', output: 'BMI: 20.00' },
          ],
          hints: ['Read both values with sc.nextDouble() into double variables.', 'Beware height * height inside a sum: divide by (height * height), not by height.', 'Use System.out.printf("BMI: %.2f\\n", bmi); to fix two decimals.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double weight = sc.nextDouble();
        double height = sc.nextDouble();
        // compute bmi and print it with two decimals
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double weight = sc.nextDouble();
        double height = sc.nextDouble();
        double bmi = weight / (height * height);
        System.out.printf("BMI: %.2f\\n", bmi);
        sc.close();
    }
}`,
        },
      ],
    },
    // ------------------------------------------------------------------ 3
    {
      status: 'PUBLISHED',
      slug: 'operators-and-expressions',
      module: 1,
      title: 'Operators & Expressions',
      titleKn: 'ಆಪರೇಟರ್ ಮತ್ತು ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ಗಳು',
      summary: 'Read Java expressions the way the JVM does: integer division, %, ++ and +=, comparisons, short-circuit logic, ternary, precedence and casts.',
      summaryKn: 'Java ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ಗಳನ್ನು JVM ನಂತೆಯೇ ಓದಲು ಕಲಿಯಿರಿ: ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ, %, ++ ಮತ್ತು +=, ಹೋಲಿಕೆ, ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್ ತರ್ಕ, ಟರ್ನರಿ, ಪ್ರಿಸಿಡೆನ್ಸ್ ಮತ್ತು ಕಾಸ್ಟ್.',
      minutes: 16,
      xp: 115,
      concept: {
        en: {
          what: 'An expression mixes values with operators and produces exactly one value. Arithmetic uses + - * / %; when both operands are int the division is an integer division that throws away the fraction (7 / 2 is 3) and % gives the remainder (7 % 2 is 1). ++ and -- add or subtract one, compound assignments such as += update in place, comparisons (== != < > <= >=) produce a boolean, && and || combine booleans with short-circuit evaluation and ?: chooses one of two values. Precedence decides what happens first: casts and unary operators, then * / %, then + -, then relational comparisons, then == !=, then &&, then ||, then ?:, then assignment.',
          why: 'Nearly every bug in a first month of Java is an operator bug: an integer division that silently drops .5, a condition written with = instead of ==, or a String compared with == instead of equals. Once you can evaluate an expression the way the JVM does, those bugs stop happening.',
          real: 'A bill splitter uses % to find what cannot be divided equally, a game\'s damage formula mixes precedence (base * 2 + bonus), and a login check writes `user != null && user.isActive()` relying on short-circuit so the second test never runs for a null user.',
          how: 'Add parentheses whenever you are unsure: `(double) total / count`. Use % for "last digit", "even or odd" and wrap-around maths — n % 10 is the last digit of n. With +, if either side is a String the result is a String, and evaluation runs left to right: 1 + 2 + "3" is "33" while "1" + 2 + 3 is "123". Compare objects such as String with .equals(), never with ==. Use the ternary as a one-line if: `int max = a > b ? a : b;`. After count++ the value is already increased; build the habit of using ++ as its own statement.',
          rules: [
            'int / int truncates towards zero: 7 / 2 is 3, -7 / 2 is -3. Cast one side to get decimals: (double) a / b.',
            'The sign of % follows the left operand: 7 % 3 is 1, and -7 % 3 is -1.',
            'Use == only for primitives; compare String content with a.equals(b).',
            '&& and || short-circuit: the right side runs only when the left cannot decide. && binds tighter than ||.',
            'Precedence: casts/unary → * / % → + - → relational → == != → && → || → ?: → =.',
            '+ concatenates when either side is a String: 1 + 2 + "3" is "33", but "1" + 2 + 3 is "123".',
          ],
          mistakes: [
            'Expecting 7 / 2 to be 3.5 — both operands are int, so the answer is 3. Write 7 / 2.0 or (double) 7 / 2.',
            'if (name == "Asha") compares references instead of text; use name.equals("Asha").',
            'Writing a single = inside a condition (if (x = 5)) or reversing an assignment (10 = x) — both fail to compile.',
          ],
        },
        kn: {
          what: 'ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಎಂದರೆ ಮೌಲ್ಯಗಳನ್ನು ಆಪರೇಟರ್‌ಗಳಿಂದ ಸೇರಿಸಿ ಒಂದೇ ಮೌಲ್ಯ ಪಡೆಯುವುದು. ಅಂಕಗಣಿತಕ್ಕೆ + - * / % ಇವೆ; ಎರಡೂ ಬದಿ int ಆದರೆ / ಎಂಬುದು ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಆಗಿ ದಶಮಾಂಶ ಬಿಸಾಡುತ್ತದೆ (7 / 2 = 3) ಮತ್ತು % ಶೇಷ ಕೊಡುತ್ತದೆ (7 % 2 = 1). ++ ಮತ್ತು -- ಒಂದು ಸೇರಿಸು/ಕಡಿಮೆ ಮಾಡುತ್ತದೆ, += ನಂತಹ ಸಂಯುಕ್ತ ನಿಯೋಜನೆಗಳು ಅಲ್ಲೇ ಬದಲಾವಣೆ ಮಾಡುತ್ತವೆ, ಹೋಲಿಕೆಗಳು (== != < > <= >=) boolean ಕೊಡುತ್ತವೆ, && ಮತ್ತು || ಬೂಲಿಯನ್‌ಗಳನ್ನು ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್ ಮೂಲಕ ಜೋಡಿಸುತ್ತವೆ ಮತ್ತು ?: ಎರಡರಲ್ಲಿ ಒಂದನ್ನು ಆರಿಸುತ್ತದೆ. ಯಾವುದು ಮೊದಲು ಎಂದು ಪ್ರಿಸಿಡೆನ್ಸ್ ನಿರ್ಧರಿಸುತ್ತದೆ: ಕಾಸ್ಟ್ ಮತ್ತು ಯುನರಿ, ನಂತರ * / %, ನಂತರ + -, ನಂತರ ಹೋಲಿಕೆಗಳು, ನಂತರ == !=, ನಂತರ &&, ನಂತರ ||, ನಂತರ ?:, ಕೊನೆಗೆ ನಿಯೋಜನೆ.',
          why: 'Java ಕಲಿಯುವ ಮೊದಲ ತಿಂಗಳಲ್ಲಿ ಬರುವ ಬಹುತೇಕ ಬಗ್‌ಗಳು ಆಪರೇಟರ್ ಬಗ್‌ಗಳೇ: .5 ಅನ್ನು ಸದ್ದಿಲ್ಲದೆ ಬಿಸಾಡುವ ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ, == ಬದಲು = ಬರೆದ ಕಂಡೀಷನ್, ಅಥವಾ equals ಬದಲು == ನಿಂದ ಸ್ಟ್ರಿಂಗ್ ಹೋಲಿಕೆ. JVM ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಲೆಕ್ಕಿಸುವ ರೀತಿಯಲ್ಲೇ ನೀವು ಓದಲು ಕಲಿತರೆ ಈ ಬಗ್‌ಗಳು ನಿಲ್ಲುತ್ತವೆ.',
          real: 'ಬಿಲ್ ಸ್ಪ್ಲಿಟರ್ ಸಮಾನವಾಗಿ ಹಂಚಲಾಗದ ಮೊತ್ತವನ್ನು % ನಿಂದ ಕಂಡುಕೊಳ್ಳುತ್ತದೆ, ಆಟದ ಡ್ಯಾಮೇಜ್ ಸೂತ್ರ ಪ್ರಿಸಿಡೆನ್ಸ್ ಬಳಸುತ್ತದೆ (base * 2 + bonus), ಮತ್ತು ಲಾಗಿನ್ ಪರಿಶೀಲನೆ `user != null && user.isActive()` ಎಂದು ಬರೆಯುತ್ತದೆ — ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್ ಇರುವುದರಿಂದ null ಬಳಕೆದಾರನಿಗೆ ಎರಡನೇ ಷರತ್ತು ಓಡುವುದೇ ಇಲ್ಲ.',
          how: 'ಅನುಮಾನವಾದಾಗ ಆವರಣ ಹಾಕಿ: `(double) total / count`. "ಕೊನೆಯ ಅಂಕಿ", "ಸರಿ/ಬೆಸ" ಮತ್ತು ಸುತ್ತುತ್ತಿರುವ ಎಣಿಕೆಗೆ % ಬಳಸಿ — n % 10 ಎಂಬುದು n ನ ಕೊನೆಯ ಅಂಕಿ. + ಜೊತೆ ಒಂದು ಬದಿ String ಆದರೆ ಫಲಿತಾಂಶ String; ಮತ್ತು ಎಡದಿಂದ ಬಲಕ್ಕೆ ಲೆಕ್ಕವಾಗುತ್ತದೆ: 1 + 2 + "3" = "33" ಆದರೆ "1" + 2 + 3 = "123". String ನಂತಹ ಆಬ್ಜೆಕ್ಟ್‌ಗಳನ್ನು == ನಿಂದಲ್ಲ, .equals() ನಿಂದ ಹೋಲಿಸಿ. ಟರ್ನರಿ ಒಂದು ಸಾಲಿನ if: `int max = a > b ? a : b;`. count++ ನಂತರ ಮೌಲ್ಯ ಈಗಾಗಲೇ ಹೆಚ್ಚಾಗಿರುತ್ತದೆ; ++ ಅನ್ನು ಸ್ವಂತ ಸೂಚನೆಯಾಗಿ ಬಳಸುವ ಅಭ್ಯಾಸ ಮಾಡಿ.',
          rules: [
            'int / int ಶೂನ್ಯದ ಕಡೆಗೆ ಕಡಿತ ಮಾಡುತ್ತದೆ: 7 / 2 = 3, -7 / 2 = -3. ದಶಮಾಂಶ ಬೇಕಾದರೆ ಒಂದು ಬದಿಯನ್ನು ಕಾಸ್ಟ್ ಮಾಡಿ: (double) a / b.',
            '% ನ ಚಿಹ್ನೆ ಎಡಬದಿಯ ಮೌಲ್ಯವನ್ನು ಅನುಸರಿಸುತ್ತದೆ: 7 % 3 = 1 ಮತ್ತು -7 % 3 = -1.',
            '== ಅನ್ನು ಪ್ರಿಮಿಟಿವ್‌ಗಳಿಗೆ ಮಾತ್ರ ಬಳಸಿ; String ಒಳಗಿನ ಪಠ್ಯವನ್ನು a.equals(b) ನಿಂದ ಹೋಲಿಸಿ.',
            '&& ಮತ್ತು || ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್: ಎಡಬದಿಯೇ ನಿರ್ಧರಿಸಬಹುದಾದರೆ ಬಲಬದಿ ಓಡುವುದಿಲ್ಲ. &&, || ಗಿಂತ ಬಿಗಿಯಾಗಿ ಬಂಧಿಯಾಗುತ್ತದೆ.',
            'ಪ್ರಿಸಿಡೆನ್ಸ್: ಕಾಸ್ಟ್/ಯುನರಿ → * / % → + - → ಹೋಲಿಕೆ → == != → && → || → ?: → =.',
            'ಒಂದು ಬದಿ String ಆದರೆ + ಜೋಡಿಸುತ್ತದೆ: 1 + 2 + "3" = "33", ಆದರೆ "1" + 2 + 3 = "123".',
          ],
          mistakes: [
            '7 / 2 = 3.5 ಆಗುತ್ತದೆ ಎಂದು ನಿರೀಕ್ಷಿಸುವುದು — ಎರಡೂ int ಆದ್ದರಿಂದ ಉತ್ತರ 3. 7 / 2.0 ಅಥವಾ (double) 7 / 2 ಬರೆಯಿರಿ.',
            'if (name == "Asha") ಪಠ್ಯವನ್ನಲ್ಲ, ರೆಫರೆನ್ಸ್ ಹೋಲಿಸುತ್ತದೆ; name.equals("Asha") ಬಳಸಿ.',
            'if (x = 5) ಎಂದು ಕಂಡೀಷನ್ ಒಳಗೆ ಒಂದೇ = ಬರೆಯುವುದು ಅಥವಾ 10 = x ಎಂದು ಉಲ್ಟಾ ಬರೆಯುವುದು — ಎರಡೂ ಕಂಪೈಲ್ ಆಗುವುದಿಲ್ಲ.',
          ],
        },
      },
      visual: {
        type: 'pipeline',
        title: 'Evaluation order inside one Java expression',
        titleKn: 'ಒಂದೇ Java ಎಕ್ಸ್‌ಪ್ರೆಶನ್ ಒಳಗಿನ ಲೆಕ್ಕದ ಕ್ರಮ',
        steps: [
          { label: 'Casts and unary first', labelKn: 'ಮೊದಲು ಕಾಸ್ಟ್ ಮತ್ತು ಯುನರಿ', detail: 'In (double) a / b the cast happens first: a becomes 17.0 before any division. ++x also runs before the value is used.', detailKn: '(double) a / b ನಲ್ಲಿ ಕಾಸ್ಟ್ ಮೊದಲು: ಭಾಗಾಕಾರಕ್ಕೂ ಮೊದಲೇ a, 17.0 ಆಗುತ್ತದೆ. ++x ಕೂಡ ಮೌಲ್ಯ ಬಳಕೆಗೂ ಮೊದಲೇ ಓಡುತ್ತದೆ.', values: ['cast', '* / %', '+ -', 'comparison', '&& then ||', '?:', '='], highlight: [0] },
          { label: '* / % before + -', labelKn: '+ - ಗಿಂತ ಮೊದಲು * / %', detail: 'Multiplication, division and remainder bind tighter than addition: 2 + 3 * 4 is 14, not 20. Same level evaluates left to right.', detailKn: 'ಗುಣಾಕಾರ, ಭಾಗಾಕಾರ ಮತ್ತು ಶೇಷ ಸಂಕಲನಕ್ಕಿಂತ ಬಿಗಿಯಾಗಿ ಬಂಧಿಯಾಗುತ್ತವೆ: 2 + 3 * 4 = 14, 20 ಅಲ್ಲ. ಒಂದೇ ಹಂತದವು ಎಡದಿಂದ ಬಲಕ್ಕೆ ಲೆಕ್ಕವಾಗುತ್ತವೆ.', values: ['cast', '* / %', '+ -', 'comparison', '&& then ||', '?:', '='], highlight: [1] },
          { label: 'Comparisons make booleans', labelKn: 'ಹೋಲಿಕೆಗಳು ಬೂಲಿಯನ್ ಕೊಡುತ್ತವೆ', detail: 'a + b > c compares only after the sum exists. Then && is evaluated before ||, and both short-circuit: a > 0 && b / a > 2 never divides by zero when a is 0.', detailKn: 'a + b > c ನಲ್ಲಿ ಮೊದಲು ಮೊತ್ತ ಆದ ಮೇಲೆಯೇ ಹೋಲಿಕೆ. ನಂತರ || ಗಿಂತ ಮೊದಲು && ಲೆಕ್ಕವಾಗುತ್ತದೆ ಮತ್ತು ಎರಡೂ ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್: a > 0 && b / a > 2 ಇಲ್ಲಿ a = 0 ಆದರೆ ಎಂದೂ ಶೂನ್ಯದಿಂದ ಭಾಗ ಮಾಡುವುದಿಲ್ಲ.', values: ['cast', '* / %', '+ -', 'comparison', '&& then ||', '?:', '='], highlight: [2] },
          { label: '?: then assignment', labelKn: 'ನಂತರ ?: ಮತ್ತು ನಿಯೋಜನೆ', detail: 'a > b ? a : b picks one value; only then does = store it in the variable on the left.', detailKn: 'a > b ? a : b ಒಂದು ಮೌಲ್ಯ ಆರಿಸುತ್ತದೆ; ಆ ಮೇಲೆಯೇ = ಅದನ್ನು ಎಡಬದಿಯ ವೇರಿಯೇಬಲ್‌ಗೆ ಇಡುತ್ತದೆ.', values: ['cast', '* / %', '+ -', 'comparison', '&& then ||', '?:', '='], highlight: [4, 5, 6] },
        ],
      },
      code: {
        syntax: `int q = 17 / 5;              // 3   – int / int throws the fraction away
int r = 17 % 5;              // 2   – remainder
double d = (double) 17 / 5;  // 3.4 – cast one side for decimal division
count += 2;                  // count = count + 2
count++;                     // count = count + 1
boolean big = 17 > 5 && 5 > 0;   // true  – && short-circuits
String s = 17 > 5 ? "bigger" : "smaller";   // ternary
boolean same = name.equals("Asha");   // compare String content, not references`,
        code: `public class Main {
    public static void main(String[] args) {
        int a = 17;
        int b = 5;
        System.out.println(a / b);
        System.out.println(a % b);
        System.out.println((double) a / b);
        int count = 3;
        count += 2;
        count++;
        System.out.println("count = " + count);
        System.out.println(a > b ? "bigger" : "smaller");
    }
}`,
        stdin: '',
        output: '3\n2\n3.4\ncount = 6\nbigger',
        explain: [
          { line: 1, en: 'Class declaration; the file is Main.java.', kn: 'ಕ್ಲಾಸ್ ಘೋಷಣೆ; ಫೈಲ್ Main.java.' },
          { line: 2, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 3, en: 'a holds 17 as an int.', kn: 'a ನಲ್ಲಿ 17 ಎಂಬ int ಇದೆ.' },
          { line: 4, en: 'b holds 5 as an int.', kn: 'b ನಲ್ಲಿ 5 ಎಂಬ int ಇದೆ.' },
          { line: 5, en: 'Both sides are int, so this is integer division: 17 / 5 is 3 and the remaining 2 is dropped. println prints 3.', kn: 'ಎರಡೂ ಬದಿ int ಆದ್ದರಿಂದ ಇದು ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ: 17 / 5 = 3 ಮತ್ತು ಉಳಿದ 2 ಬಿಸಾಡಲಾಗುತ್ತದೆ. println 3 ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 6, en: '% gives the remainder of the same division: 17 % 5 is 2.', kn: '% ಅದೇ ಭಾಗಾಕಾರದ ಶೇಷ ಕೊಡುತ್ತದೆ: 17 % 5 = 2.' },
          { line: 7, en: 'The cast (double) converts a to 17.0 first, so the division is real division and the result is 3.4.', kn: 'ಕಾಸ್ಟ್ (double) a ಅನ್ನು ಮೊದಲು 17.0 ಆಗಿ ಬದಲಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಭಾಗಾಕಾರ ನಿಜವಾದ ದಶಮಾಂಶ ಭಾಗಾಕಾರ ಮತ್ತು ಫಲಿತಾಂಶ 3.4.' },
          { line: 8, en: 'count starts at 3.', kn: 'count 3 ರಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.' },
          { line: 9, en: 'count += 2 is shorthand for count = count + 2, so count becomes 5.', kn: 'count += 2 ಎಂದರೆ count = count + 2 ಸಂಕ್ಷಿಪ್ತ ರೂಪ, ಆದ್ದರಿಂದ count 5 ಆಗುತ್ತದೆ.' },
          { line: 10, en: 'count++ adds one: count becomes 6. Used as a statement, the postfix form and ++count behave the same.', kn: 'count++ ಒಂದು ಸೇರಿಸುತ್ತದೆ: count 6 ಆಗುತ್ತದೆ. ಸ್ವಂತ ಸೂಚನೆಯಾಗಿ ಬಳಸಿದಾಗ count++ ಮತ್ತು ++count ಒಂದೇ ರೀತಿ ವರ್ತಿಸುತ್ತವೆ.' },
          { line: 11, en: '"count = " + count concatenates text and the int 6, printing count = 6.', kn: '"count = " + count ಪಠ್ಯ ಮತ್ತು int 6 ಅನ್ನು ಜೋಡಿಸಿ count = 6 ಎಂದು ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 12, en: 'The ternary tests a > b (17 > 5 is true) and returns its second operand, "bigger".', kn: 'ಟರ್ನರಿ a > b (17 > 5 ನಿಜ) ಪರೀಕ್ಷಿಸಿ ಎರಡನೇ ಆಪರೆಂಡ್ "bigger" ಮರಳಿ ಕೊಡುತ್ತದೆ.' },
          { line: 13, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 14, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        execution: [
          { en: 'javac fixes the type of every sub-expression: a / b is int, (double) a / b is double, a > b is boolean.', kn: 'javac ಪ್ರತಿ ಉಪ-ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ನ ಟೈಪ್ ನಿರ್ಧರಿಸುತ್ತದೆ: a / b int, (double) a / b double, a > b boolean.' },
          { en: 'Line by line the program evaluates: 17 / 5 = 3, 17 % 5 = 2, 17.0 / 5 = 3.4.', kn: 'ಸಾಲಿನಂತೆ ಪ್ರೋಗ್ರಾಂ ಲೆಕ್ಕಿಸುತ್ತದೆ: 17 / 5 = 3, 17 % 5 = 2, 17.0 / 5 = 3.4.' },
          { en: 'count grows 3 → 5 → 6 through += and ++, and the ternary returns "bigger" because 17 > 5.', kn: 'count, += ಮತ್ತು ++ ಮೂಲಕ 3 → 5 → 6 ಆಗುತ್ತದೆ ಮತ್ತು 17 > 5 ಆದ್ದರಿಂದ ಟರ್ನರಿ "bigger" ಕೊಡುತ್ತದೆ.' },
          { en: 'The five values are printed in order: 3, 2, 3.4, count = 6, bigger.', kn: 'ಐದು ಮೌಲ್ಯಗಳು ಕ್ರಮವಾಗಿ ಮುದ್ರಣವಾಗುತ್ತವೆ: 3, 2, 3.4, count = 6, bigger.' },
        ],
        mistakes: [
          { bad: 'double avg = total / count;   // ints on both sides', good: 'double avg = (double) total / count;', en: 'Integer division happens first and the fraction is lost before the value reaches the double. Cast one operand first.', kn: 'ಮೊದಲು ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ನಡೆದು ದಶಮಾಂಶ ಮೌಲ್ಯ double ಗೆ ತಲುಪುವ ಮೊದಲೇ ಕಳೆದುಹೋಗುತ್ತದೆ. ಮೊದಲು ಒಂದು ಆಪರೆಂಡ್ ಕಾಸ್ಟ್ ಮಾಡಿ.' },
          { bad: 'if (name == "Asha")', good: 'if (name.equals("Asha"))', en: '== compares the two references (memory addresses); equals() compares the text inside.', kn: '== ಎರಡು ರೆಫರೆನ್ಸ್‌ಗಳನ್ನು (ಮೆಮೊರಿ ವಿಳಾಸ) ಹೋಲಿಸುತ್ತದೆ; equals() ಒಳಗಿನ ಪಠ್ಯ ಹೋಲಿಸುತ್ತದೆ.' },
          { bad: 'System.out.println("Total: " + 2 + 3);   // Total: 23', good: 'System.out.println("Total: " + (2 + 3));   // Total: 5', en: 'Once a String is on the left, every + becomes concatenation. Parenthesise the arithmetic you want first.', kn: 'ಎಡಬದಿ String ಆದ ಮೇಲೆ ಪ್ರತಿ + ಜೋಡಣೆಯಾಗುತ್ತದೆ. ಮೊದಲು ಲೆಕ್ಕ ಬೇಕಾದರೆ ಆವರಣ ಹಾಕಿ.' },
        ],
        debug: { en: 'When a number comes out wrong, print the pieces instead of the formula: add temporary System.out.println(a); System.out.println(b); and compare with what you expect. For an unexpected boolean, print the two sides separately and check which one is false. Remember that a compile error on an operator (bad operand types) always names the exact types javac found, e.g. "bad operand types for binary operator \'+\' first type: String second type: int[]".', kn: 'ಸಂಖ್ಯೆ ತಪ್ಪು ಬಂದಾಗ ಸೂತ್ರದ ಬದಲು ಭಾಗಗಳನ್ನು ಮುದ್ರಿಸಿ: ತಾತ್ಕಾಲಿಕವಾಗಿ System.out.println(a); System.out.println(b); ಸೇರಿಸಿ ನಿರೀಕ್ಷೆಯೊಂದಿಗೆ ಹೋಲಿಸಿ. ಬೂಲಿಯನ್ ಅನಿರೀಕ್ಷಿತವಾದರೆ ಎರಡೂ ಬದಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಮುದ್ರಿಸಿ ಯಾವುದು false ಎಂದು ನೋಡಿ. ಆಪರೇಟರ್‌ನ ಕಂಪೈಲ್ ದೋಷ ಯಾವಾಗಲೂ javac ಕಂಡ ಟೈಪ್‌ಗಳನ್ನು ಹೆಸರಿಸುತ್ತದೆ, ಉದಾ. "bad operand types for binary operator \'+\' first type: String second type: int[]".' },
        tryIt: { en: 'Change line 5 to System.out.println(a / b * 1.0); and predict what prints — it is 3.0, because the int division finishes before the multiplication. Then add a line that prints 1 + 2 + "3" and another that prints "1" + 2 + 3, and explain the difference.', kn: '5ನೇ ಸಾಲನ್ನು System.out.println(a / b * 1.0); ಆಗಿ ಬದಲಿಸಿ ಏನು ಮುದ್ರಣವಾಗುತ್ತದೆ ಊಹಿಸಿ — 3.0, ಏಕೆಂದರೆ ಗುಣಾಕಾರಕ್ಕೂ ಮೊದಲೇ ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಮುಗಿಯುತ್ತದೆ. ನಂತರ 1 + 2 + "3" ಮತ್ತು "1" + 2 + 3 ಮುದ್ರಿಸುವ ಎರಡು ಸಾಲು ಸೇರಿಸಿ ವ್ಯತ್ಯಾಸ ವಿವರಿಸಿ.' },
      },
      teacher: {
        problem: { en: 'Read a total number of seconds as an integer. Print how many full hours, how many full minutes, and how many seconds are left, each on its own labelled line: Hours: h, Minutes: m, Seconds: s.', kn: 'ಒಟ್ಟು ಸೆಕೆಂಡುಗಳನ್ನು ಪೂರ್ಣಾಂಕವಾಗಿ ಓದಿ. ಅದರಲ್ಲಿ ಎಷ್ಟು ಪೂರ್ಣ ಗಂಟೆಗಳು, ಎಷ್ಟು ಪೂರ್ಣ ನಿಮಿಷಗಳು ಮತ್ತು ಎಷ್ಟು ಸೆಕೆಂಡುಗಳು ಉಳಿದಿವೆ ಎಂದು ಪ್ರತ್ಯೇಕ ಲೇಬಲ್ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸಿ: Hours: h, Minutes: m, Seconds: s.' },
        inputExample: '3725',
        outputExample: 'Hours: 1\nMinutes: 2\nSeconds: 5',
        thinking: [
          { title: 'Find the hours', titleKn: 'ಗಂಟೆಗಳನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ', en: 'One hour is 3600 seconds, so the full hours are totalSeconds / 3600 = 1 for 3725. Integer division is exactly what I need here.', kn: 'ಒಂದು ಗಂಟೆ = 3600 ಸೆಕೆಂಡು. ಹಾಗಾಗಿ ಪೂರ್ಣ ಗಂಟೆಗಳು totalSeconds / 3600 = 1 (3725 ಗೆ). ಇಲ್ಲಿ ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರವೇ ಬೇಕಾಗಿರುವುದು.' },
          { title: 'Remove the hours, keep the rest', titleKn: 'ಗಂಟೆ ತೆಗೆದು ಉಳಿದದ್ದು ಇಟ್ಟುಕೊಳ್ಳಿ', en: 'totalSeconds % 3600 throws away whole hours and keeps 125 seconds. Dividing that by 60 gives 2 full minutes.', kn: 'totalSeconds % 3600 ಪೂರ್ಣ ಗಂಟೆಗಳನ್ನು ಬಿಸಾಡಿ 125 ಸೆಕೆಂಡು ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ಅದನ್ನು 60 ನಿಂದ ಭಾಗಿಸಿದರೆ 2 ಪೂರ್ಣ ನಿಮಿಷ.' },
          { title: 'What is left is seconds', titleKn: 'ಉಳಿದದ್ದೇ ಸೆಕೆಂಡು', en: 'totalSeconds % 60 is 5, the seconds that do not fill a minute. Check: 1 * 3600 + 2 * 60 + 5 = 3725.', kn: 'totalSeconds % 60 = 5, ಒಂದು ನಿಮಿಷ ತುಂಬಿಸದ ಸೆಕೆಂಡುಗಳು. ಪರಿಶೀಲನೆ: 1 * 3600 + 2 * 60 + 5 = 3725.' },
        ],
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int totalSeconds = sc.nextInt();
        int hours = totalSeconds / 3600;
        int minutes = (totalSeconds % 3600) / 60;
        int seconds = totalSeconds % 60;
        System.out.println("Hours: " + hours);
        System.out.println("Minutes: " + minutes);
        System.out.println("Seconds: " + seconds);
        sc.close();
    }
}`,
        stdin: '3725',
        expected: 'Hours: 1\nMinutes: 2\nSeconds: 5',
        explain: [
          { line: 1, en: 'Imports Scanner for reading standard input.', kn: 'ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ ಓದಲು Scanner ಇಂಪೋರ್ಟ್ ಮಾಡುತ್ತದೆ.' },
          { line: 3, en: 'The public class Main, matching the file name Main.java.', kn: 'public class Main, ಫೈಲ್ ಹೆಸರು Main.java ಗೆ ಹೊಂದುತ್ತದೆ.' },
          { line: 4, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 5, en: 'One Scanner over System.in.', kn: 'System.in ಮೇಲೆ ಒಂದು Scanner.' },
          { line: 6, en: 'Reads the single integer 3725.', kn: 'ಒಂದೇ ಪೂರ್ಣಾಂಕ 3725 ಓದುತ್ತದೆ.' },
          { line: 7, en: 'Integer division by 3600 removes the partial hour: 3725 / 3600 = 1.', kn: '3600 ನಿಂದ ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಅಪೂರ್ಣ ಗಂಟೆಯನ್ನು ಬಿಸಾಡುತ್ತದೆ: 3725 / 3600 = 1.' },
          { line: 8, en: 'totalSeconds % 3600 is the leftover 125 seconds; 125 / 60 = 2 full minutes. Parentheses force the % to happen before the /.', kn: 'totalSeconds % 3600 ಎಂಬುದು ಉಳಿದ 125 ಸೆಕೆಂಡು; 125 / 60 = 2 ಪೂರ್ಣ ನಿಮಿಷ. ಆವರಣವು / ಗಿಂತ ಮೊದಲು % ಆಗುವಂತೆ ಮಾಡುತ್ತದೆ.' },
          { line: 9, en: 'totalSeconds % 60 keeps only the seconds that do not complete a minute: 5.', kn: 'totalSeconds % 60 ಒಂದು ನಿಮಿಷ ಪೂರ್ತಿಗೊಳಿಸದ ಸೆಕೆಂಡುಗಳನ್ನು ಮಾತ್ರ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ: 5.' },
          { line: 10, en: 'Prints the label and the value: Hours: 1.', kn: 'ಲೇಬಲ್ ಮತ್ತು ಮೌಲ್ಯ ಮುದ್ರಿಸುತ್ತದೆ: Hours: 1.' },
          { line: 11, en: 'Prints Minutes: 2.', kn: 'Minutes: 2 ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 12, en: 'Prints Seconds: 5.', kn: 'Seconds: 5 ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 13, en: 'Closes the Scanner.', kn: 'Scanner ಮುಚ್ಚುತ್ತದೆ.' },
          { line: 14, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 15, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        verify: { en: 'Run with 3725 and check the three lines. Then try 60 → Hours: 0, Minutes: 1, Seconds: 0 and 3599 → Hours: 0, Minutes: 59, Seconds: 59. If minutes comes out as 62 you forgot the % 3600.', kn: '3725 ನೊಂದಿಗೆ ಓಡಿಸಿ ಮೂರು ಸಾಲು ಪರಿಶೀಲಿಸಿ. ನಂತರ 60 → Hours: 0, Minutes: 1, Seconds: 0 ಮತ್ತು 3599 → Hours: 0, Minutes: 59, Seconds: 59 ಪ್ರಯತ್ನಿಸಿ. ನಿಮಿಷ 62 ಬಂದರೆ % 3600 ಮರೆತಿದ್ದೀರಿ.' },
        why: { en: 'The problem is a base conversion: one hour is 3600 seconds and one minute is 60. % strips the part you already counted and / counts how many full units fit. Using the same pattern for rupees and paise or kilometres and metres never needs a loop.', kn: 'ಇದು ಬೇಸ್ ಪರಿವರ್ತನೆಯ ಪ್ರಶ್ನೆ: ಒಂದು ಗಂಟೆ 3600 ಸೆಕೆಂಡು, ಒಂದು ನಿಮಿಷ 60. % ಎಂದು ಈಗಾಗಲೇ ಎಣಿಸಿದ ಭಾಗವನ್ನು ತೆಗೆದುಹಾಕುತ್ತದೆ ಮತ್ತು / ಎಷ್ಟು ಪೂರ್ಣ ಘಟಕ ಹಿಡಿಯುತ್ತದೆ ಎಂದು ಎಣಿಸುತ್ತದೆ. ಇದೇ ಮಾದರಿಯನ್ನು ರೂಪಾಯಿ-ಪೈಸೆ ಅಥವಾ ಕಿಲೋಮೀಟರ್-ಮೀಟರ್‌ಗೆ ಬಳಸಿದರೆ ಲೂಪ್ ಬೇಕೇ ಇಲ್ಲ.' },
        check: {
          question: { en: 'Why does line 8 need the parentheses in (totalSeconds % 3600) / 60?', kn: '8ನೇ ಸಾಲಿನ (totalSeconds % 3600) / 60 ನಲ್ಲಿ ಆವರಣ ಏಕೆ ಬೇಕು?' },
          options: ['Because % and / have the same precedence and evaluate left to right, so without them the % would apply to the wrong operands', 'Because % has higher precedence than / and must be forced lower', 'Because Java does not allow two operators in one expression', 'Because totalSeconds would otherwise be treated as a String'],
          optionsKn: ['% ಮತ್ತು / ಒಂದೇ ಪ್ರಿಸಿಡೆನ್ಸ್ ಹೊಂದಿದ್ದು ಎಡದಿಂದ ಬಲಕ್ಕೆ ಲೆಕ್ಕವಾಗುತ್ತವೆ, ಆದ್ದರಿಂದ ಆವರಣ ಇಲ್ಲದಿದ್ದರೆ % ತಪ್ಪು ಆಪರೆಂಡ್‌ಗಳಿಗೆ ಅನ್ವಯವಾಗುತ್ತದೆ', '% ಗೆ / ಗಿಂತ ಹೆಚ್ಚು ಪ್ರಿಸಿಡೆನ್ಸ್ ಇದೆ ಮತ್ತು ಅದನ್ನು ಕಡಿಮೆ ಮಾಡಬೇಕು', 'Java ಒಂದೇ ಎಕ್ಸ್‌ಪ್ರೆಶನ್‌ನಲ್ಲಿ ಎರಡು ಆಪರೇಟರ್ ಬಿಡುವುದಿಲ್ಲ', 'ಇಲ್ಲದಿದ್ದರೆ totalSeconds ಅನ್ನು String ಎಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ'],
          answer: 0,
          explain: { en: 'Without parentheses totalSeconds % 3600 / 60 groups as ((totalSeconds % 3600) / 60) here only by luck of left-to-right order — but (totalSeconds % (3600 / 60)) is what a careless reader assumes. Parentheses state the intent so a human and the compiler agree.', kn: 'ಆವರಣ ಇಲ್ಲದೆ totalSeconds % 3600 / 60 ಎಂಬುದು ಎಡದಿಂದ ಬಲಕ್ಕೆ ((totalSeconds % 3600) / 60) ಆಗುತ್ತದೆ — ಆದರೆ ಓದುಗ ಎಣಿಸುವುದು (totalSeconds % (3600 / 60)) ಎಂದು. ಆವರಣ ಉದ್ದೇಶವನ್ನು ಸ್ಪಷ್ಟಪಡಿಸಿ ಮನುಷ್ಯ ಮತ್ತು ಕಂಪೈಲರ್ ಒಂದೇ ಅರ್ಥ ಮಾಡುವಂತೆ ಮಾಡುತ್ತದೆ.' },
        },
      },
      mastery: {
        passPercent: 80,
        questions: [
          { kind: 'MCQ', prompt: { en: 'Both a and b are int and a = 7, b = 2. What is a / b?', kn: 'a ಮತ್ತು b ಎರಡೂ int, a = 7, b = 2. a / b ಎಷ್ಟು?' }, options: ['3', '3.5', '4', '0'], answer: 0, explain: { en: 'int / int is integer division: 7 / 2 = 3. The 0.5 is truncated, so a / 2.0 or (double) a / b would be needed for 3.5.', kn: 'int / int ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ: 7 / 2 = 3. .5 ಕಡಿತವಾಗುತ್ತದೆ; 3.5 ಬೇಕಾದರೆ a / 2.0 ಅಥವಾ (double) a / b ಬೇಕು.' }, tag: 'division' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed? System.out.println(17 % 5);', kn: 'System.out.println(17 % 5); ಏನು ಮುದ್ರಿಸುತ್ತದೆ?' }, options: ['3', '2', '3.4', '5'], answer: 1, explain: { en: '% is the remainder: 17 = 5 * 3 + 2, so 17 % 5 is 2.', kn: '% ಶೇಷ: 17 = 5 * 3 + 2, ಆದ್ದರಿಂದ 17 % 5 = 2.' }, tag: 'modulus' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed?\nint x = 10;\nint y = 3;\nSystem.out.println(x / y + " " + x % y);', kn: 'ಏನು ಮುದ್ರಣವಾಗುತ್ತದೆ?\nint x = 10;\nint y = 3;\nSystem.out.println(x / y + " " + x % y);' }, options: ['3.33 1', '3 1', '3 3', '10 3'], answer: 1, explain: { en: '10 / 3 is 3 and 10 % 3 is 1; both are int, then concatenated with the space into "3 1".', kn: '10 / 3 = 3 ಮತ್ತು 10 % 3 = 1; ಎರಡೂ int, ನಂತರ ಸ್ಪೇಸ್ ಜೊತೆ ಜೋಡಣೆಯಾಗಿ "3 1".' }, tag: 'division' },
          { kind: 'MCQ', prompt: { en: 'a is false. What happens in the condition `a && b`?', kn: 'a ಯ ಮೌಲ್ಯ false. `a && b` ಕಂಡೀಷನ್‌ನಲ್ಲಿ ಏನಾಗುತ್ತದೆ?' }, options: ['b is evaluated and the result is false', 'b is not evaluated at all because && short-circuits; the result is false', 'The condition becomes true', 'It is a compile-time error'], answer: 1, explain: { en: '&& short-circuits: as soon as the left side is false the whole expression is false, so the right side never runs — this is what protects you in a != 0 && 10 / a > 1.', kn: '&& ಶಾರ್ಟ್-ಸರ್ಕ್ಯೂಟ್: ಎಡಬದಿ false ಆದ ಕೂಡಲೇ ಇಡೀ ಎಕ್ಸ್‌ಪ್ರೆಶನ್ false, ಆದ್ದರಿಂದ ಬಲಬದಿ ಓಡುವುದೇ ಇಲ್ಲ — a != 0 && 10 / a > 1 ನಲ್ಲಿ ಇದೇ ನಿಮ್ಮನ್ನು ಕಾಯುತ್ತದೆ.' }, tag: 'short-circuit' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed? System.out.println(1 + 2 + "3");', kn: 'System.out.println(1 + 2 + "3"); ಏನು ಮುದ್ರಿಸುತ್ತದೆ?' }, options: ['123', '33', '6', '15'], answer: 1, explain: { en: '1 + 2 is computed first as 3, then 3 + "3" converts it to the String "33". With "1" + 2 + 3 the result would be "123".', kn: 'ಮೊದಲು 1 + 2 = 3 ಲೆಕ್ಕವಾಗಿ, ನಂತರ 3 + "3" ಅದನ್ನು "33" ಸ್ಟ್ರಿಂಗ್ ಆಗಿ ಬದಲಿಸುತ್ತದೆ. "1" + 2 + 3 ಆದರೆ ಫಲಿತಾಂಶ "123" ಆಗುತ್ತಿತ್ತು.' }, tag: 'concat-precedence' },
        ],
      },
      exercises: [
        { prompt: 'You have totalSeconds = 5000. Write the statements that compute how many whole minutes it contains and print that number.', promptKn: 'totalSeconds = 5000 ಇದೆ. ಅದರಲ್ಲಿ ಎಷ್ಟು ಪೂರ್ಣ ನಿಮಿಷಗಳಿವೆ ಎಂದು ಲೆಕ್ಕಿಸಿ ಆ ಸಂಖ್ಯೆ ಮುದ್ರಿಸುವ ಸೂಚನೆಗಳನ್ನು ಬರೆಯಿರಿ.', hints: ['One minute is 60 seconds and you want only whole minutes, so use integer division.', 'Do not multiply or cast — int / int already drops the remainder.'], hintsKn: ['ಒಂದು ನಿಮಿಷ 60 ಸೆಕೆಂಡು ಮತ್ತು ಪೂರ್ಣ ನಿಮಿಷ ಮಾತ್ರ ಬೇಕು, ಆದ್ದರಿಂದ ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಬಳಸಿ.', 'ಗುಣಾಕಾರ ಅಥವಾ ಕಾಸ್ಟ್ ಬೇಡ — int / int ಸಾಕು.'], answer: 'int totalSeconds = 5000;\nint minutes = totalSeconds / 60;\nSystem.out.println(minutes);', explain: '5000 / 60 = 83 because integer division keeps only the whole part; the leftover 20 seconds can be found with 5000 % 60.', explainKn: 'ಪೂರ್ಣಾಂಕ ಭಾಗಾಕಾರ ಪೂರ್ಣ ಭಾಗ ಮಾತ್ರ ಇಟ್ಟುಕೊಳ್ಳುವುದರಿಂದ 5000 / 60 = 83; ಉಳಿದ 20 ಸೆಕೆಂಡು 5000 % 60 ನಿಂದ ಸಿಗುತ್ತದೆ.' },
        { prompt: 'Two ints hold a = 7 and b = 2. Print their exact quotient with decimals (3.5) using a cast.', promptKn: 'ಎರಡು int ಗಳಲ್ಲಿ a = 7 ಮತ್ತು b = 2 ಇದೆ. ಕಾಸ್ಟ್ ಬಳಸಿ ಅವುಗಳ ನಿಖರ ಭಾಗಲಬ್ಧವನ್ನು ದಶಮಾಂಶದೊಂದಿಗೆ (3.5) ಮುದ್ರಿಸಿ.', hints: ['Cast one operand, not the result: (double) a / b.', 'Casting after the division is too late — the fraction is already gone.'], hintsKn: ['ಫಲಿತಾಂಶವನ್ನಲ್ಲ, ಒಂದು ಆಪರೆಂಡ್ ಅನ್ನು ಕಾಸ್ಟ್ ಮಾಡಿ: (double) a / b.', 'ಭಾಗಾಕಾರದ ನಂತರ ಕಾಸ್ಟ್ ಮಾಡಿದರೆ ತಡವಾಗುತ್ತದೆ — ದಶಮಾಂಶ ಈಗಾಗಲೇ ಹೋಗಿದೆ.'], answer: 'int a = 7;\nint b = 2;\nSystem.out.println((double) a / b);', explain: '(double) a turns 7 into 7.0 before the division, so b is promoted too and the result is 3.5.', explainKn: '(double) a ಭಾಗಾಕಾರಕ್ಕೂ ಮೊದಲೇ 7 ಅನ್ನು 7.0 ಆಗಿ ಬದಲಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ b ಕೂಡ ಉನ್ನತಿಗೊಳ್ಳುತ್ತದೆ ಮತ್ತು ಫಲಿತಾಂಶ 3.5.' },
      ],
      problems: [
        {
          slug: 'java-m1-two-digit-split', kind: 'GUIDED', title: 'Tens and ones', titleKn: 'ಹತ್ತು ಮತ್ತು ಒಂದು ಸ್ಥಾನ', difficulty: 'EASY',
          statement: 'Read a two-digit integer n. Print its tens digit and its ones digit on two lines:\n\nTens: <t>\nOnes: <o>',
          statementKn: 'ಎರಡು ಅಂಕಿಯ ಪೂರ್ಣಾಂಕ n ಓದಿ. ಅದರ ಹತ್ತರ ಸ್ಥಾನದ ಅಂಕಿ ಮತ್ತು ಒಂದರ ಸ್ಥಾನದ ಅಂಕಿಯನ್ನು ಎರಡು ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸಿ:\n\nTens: <t>\nOnes: <o>',
          inputFormat: 'One line: one integer n between 10 and 99.',
          outputFormat: 'Two lines, each a label followed by one digit.',
          constraints: '10 <= n <= 99',
          examples: [{ input: '47', output: 'Tens: 4\nOnes: 7', explanation: '47 / 10 = 4 and 47 % 10 = 7.' }],
          tests: [
            { input: '90', output: 'Tens: 9\nOnes: 0' },
            { input: '23', output: 'Tens: 2\nOnes: 3' },
          ],
          hints: ['Integer division by 10 removes the ones digit: n / 10.', 'The remainder n % 10 is exactly the ones digit.', 'For 90 the ones digit is 0 — that is correct, do not skip printing it.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // split n into tens and ones
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int tens = n / 10;
        int ones = n % 10;
        System.out.println("Tens: " + tens);
        System.out.println("Ones: " + ones);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-larger-of-two', kind: 'LOGIC', title: 'Larger of two', titleKn: 'ಎರಡರಲ್ಲಿ ದೊಡ್ಡದು', difficulty: 'EASY',
          statement: 'Read two integers a and b. Print the larger one on a single line. If they are equal, print that value.',
          statementKn: 'ಎರಡು ಪೂರ್ಣಾಂಕಗಳು a ಮತ್ತು b ಓದಿ. ದೊಡ್ಡದನ್ನು ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಮುದ್ರಿಸಿ. ಎರಡೂ ಸಮಾನವಾದರೆ ಆ ಮೌಲ್ಯವನ್ನು ಮುದ್ರಿಸಿ.',
          inputFormat: 'One line: two integers a and b separated by a space.',
          outputFormat: "One line: the larger integer.",
          constraints: '-1000000 <= a, b <= 1000000',
          examples: [{ input: '8 5', output: '8' }],
          tests: [
            { input: '12 30', output: '30' },
            { input: '7 7', output: '7' },
            { input: '-4 -9', output: '-4' },
          ],
          hints: ['No if statement is needed: use the ternary operator a > b ? a : b.', 'Be careful with negative numbers — comparing with > works correctly for them.', 'Print the chosen value directly; the output is just the number.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        // print the larger value
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        int larger = a > b ? a : b;
        System.out.println(larger);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-average-of-two', kind: 'LOGIC', title: 'Average of two numbers', titleKn: 'ಎರಡು ಸಂಖ್ಯೆಗಳ ಸರಾಸರಿ', difficulty: 'MEDIUM',
          statement: 'Read two integers a and b. Print their average with exactly two digits after the point:\n\nAverage: <avg>\n\nThe answer must not be truncated to a whole number.',
          statementKn: 'ಎರಡು ಪೂರ್ಣಾಂಕಗಳು a ಮತ್ತು b ಓದಿ. ಅವುಗಳ ಸರಾಸರಿಯನ್ನು ದಶಮಾಂಶದ ನಂತರ ನಿಖರವಾಗಿ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ ಮುದ್ರಿಸಿ:\n\nAverage: <avg>\n\nಉತ್ತರವನ್ನು ಪೂರ್ಣ ಸಂಖ್ಯೆಗೆ ಕಡಿತ ಮಾಡಬಾರದು.',
          inputFormat: 'One line: two integers a and b separated by a space.',
          outputFormat: 'One line: the label Average: followed by a number with two decimals.',
          constraints: '-10000 <= a, b <= 10000',
          examples: [{ input: '7 8', output: 'Average: 7.50', explanation: '(7 + 8) / 2.0 = 7.5, and %.2f prints it as 7.50.' }],
          tests: [
            { input: '10 20', output: 'Average: 15.00' },
            { input: '1 2', output: 'Average: 1.50' },
            { input: '-3 4', output: 'Average: 0.50' },
          ],
          hints: ['(a + b) / 2 is int division and gives 7 instead of 7.5 — cast before dividing.', '(double) (a + b) / 2 or (a + b) / 2.0 both work.', 'Print with System.out.printf("Average: %.2f\\n", average);'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        // compute the average and print it with two decimals
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        double average = (double) (a + b) / 2;
        System.out.printf("Average: %.2f\\n", average);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-reverse-three-digits', kind: 'LOGIC', title: 'Reverse a three-digit number', titleKn: 'ಮೂರು ಅಂಕಿಯ ಸಂಖ್ಯೆಯನ್ನು ಉಲ್ಟಾ ಮಾಡಿ', difficulty: 'MEDIUM',
          statement: 'Read a three-digit integer n. Print the number formed by its digits in reverse order:\n\nReversed: <r>\n\nLeading zeros of the reversed number are dropped because you print an integer (120 becomes 21).',
          statementKn: 'ಮೂರು ಅಂಕಿಯ ಪೂರ್ಣಾಂಕ n ಓದಿ. ಅದರ ಅಂಕಿಗಳನ್ನು ಉಲ್ಟಾ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿ ಆ ಸಂಖ್ಯೆ ಮುದ್ರಿಸಿ:\n\nReversed: <r>\n\nಉಲ್ಟಾ ಸಂಖ್ಯೆಯ ಮುಂದಿನ ಸೊನ್ನೆಗಳು ತೇಲಿಹೋಗುತ್ತವೆ ಏಕೆಂದರೆ ಪೂರ್ಣಾಂಕ ಮುದ್ರಿಸುತ್ತೀರಿ (120 → 21).',
          inputFormat: 'One line: one integer n between 100 and 999.',
          outputFormat: 'One line: the label Reversed: followed by one integer.',
          constraints: '100 <= n <= 999',
          examples: [{ input: '372', output: 'Reversed: 273', explanation: 'Ones 2 becomes hundreds, tens 7 stays in the middle, hundreds 3 becomes ones: 2 * 100 + 7 * 10 + 3 = 273.' }],
          tests: [
            { input: '120', output: 'Reversed: 21' },
            { input: '509', output: 'Reversed: 905' },
            { input: '111', output: 'Reversed: 111' },
          ],
          hints: ['Peel the digits with % and /: ones = n % 10, then n = n / 10 drops that digit.', 'After one peel, the next digit is again n % 10 (this was the tens digit).', 'Build the answer as ones * 100 + tens * 10 + hundreds.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // extract the three digits and print the reversed number
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int ones = n % 10;
        int tens = (n / 10) % 10;
        int hundreds = n / 100;
        int reversed = ones * 100 + tens * 10 + hundreds;
        System.out.println("Reversed: " + reversed);
        sc.close();
    }
}`,
        },
      ],
    },
    // ------------------------------------------------------------------ 4
    {
      status: 'PUBLISHED',
      slug: 'input-output-and-scanner',
      module: 1,
      title: 'Console Output & Scanner Input',
      titleKn: 'ಕನ್ಸೋಲ್ ಔಟ್‌ಪುಟ್ ಮತ್ತು Scanner ಇನ್‌ಪುಟ್',
      summary: 'Print with println, print, printf and String.format, then read integers, decimals, words and whole lines with java.util.Scanner — including the leftover-newline pitfall.',
      summaryKn: 'println, print, printf ಮತ್ತು String.format ನಿಂದ ಮುದ್ರಿಸಿ, ನಂತರ java.util.Scanner ನಿಂದ ಪೂರ್ಣಾಂಕ, ದಶಮಾಂಶ, ಪದ ಮತ್ತು ಪೂರ್ಣ ಸಾಲು ಓದಿ — ಉಳಿದ ಹೊಸ ಸಾಲಿನ ಮೋಸ ಸೇರಿದಂತೆ.',
      minutes: 16,
      xp: 120,
      concept: {
        en: {
          what: 'Java reads standard input with java.util.Scanner and writes standard output with System.out. Per line you have System.out.println (text + newline), System.out.print (text, no newline) and System.out.printf (formatted text with placeholders %d for integers, %s for text, %.2f for two decimals, %c for a char). String.format uses the same placeholders to build a String instead of printing it. Scanner gives you nextInt(), nextDouble(), next() for a single word and nextLine() for the rest of the line. The famous trap: nextInt() and nextDouble() stop before the line break, so the next nextLine() returns an empty string — consume that leftover with one extra nextLine() first.',
          why: 'Every coding platform feeds values through stdin and compares your stdout character by character. Knowing Scanner and printf exactly is the difference between "my logic is right" and "accepted": one missing newline, one extra prompt or one empty nextLine() and the answer is wrong.',
          real: 'A billing CLI reads an item name with next(), a quantity with nextInt() and a price with nextDouble(), then prints the receipt with printf("Total: %.2f\\n", total). The exact same three calls are the first lines of almost every competitive-programming Java template.',
          how: 'Add `import java.util.Scanner;` at the top, then inside main `Scanner sc = new Scanner(System.in);`. Read what the input actually contains: nextInt() for whole numbers, nextDouble() for decimals, next() for one word without spaces, nextLine() for a full line. After a numeric read, call sc.nextLine() once before the next nextLine(). Print with System.out.println for plain text and System.out.printf("Average: %.2f\\n", avg) when decimals must be exact. Build reusable text with String.format("User %s scored %d", name, score). Finish with sc.close().',
          rules: [
            'Import java.util.Scanner and create exactly one Scanner over System.in before reading.',
            'nextInt() and nextDouble() read one token; next() reads one word; nextLine() reads everything up to the line break.',
            'After nextInt() or nextDouble(), an extra sc.nextLine() is needed before nextLine() can read real text, otherwise it returns "".',
            'printf placeholders: %d int, %s String, %.2f two decimals, %c char; write \\n for a newline in judged code.',
            'Judged programs print only the required output — never print prompts such as "Enter age: ".',
            'Call sc.close() at the end to release System.in.',
          ],
          mistakes: [
            'Printing "Enter your name: " before reading — the judge compares exact stdout, so the prompt makes the answer wrong.',
            'Mixing nextInt() and nextLine() without the extra nextLine(), so the name is read as an empty line and the output is blank.',
            'Using %d with a double (IllegalFormatConversionException) or %f with an int — use %.2f for doubles and %d for ints.',
          ],
        },
        kn: {
          what: 'Java ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್ ಅನ್ನು java.util.Scanner ನಿಂದ ಓದುತ್ತದೆ ಮತ್ತು ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಔಟ್‌ಪುಟ್ ಅನ್ನು System.out ನಿಂದ ಬರೆಯುತ್ತದೆ. ಮೂರು ಮುದ್ರಣ ವಿಧಾನಗಳಿವೆ: System.out.println (ಪಠ್ಯ + ಹೊಸ ಸಾಲು), System.out.print (ಪಠ್ಯ, ಹೊಸ ಸಾಲು ಇಲ್ಲ) ಮತ್ತು System.out.printf (ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್‌ಗಳೊಂದಿಗೆ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿದ ಪಠ್ಯ — ಪೂರ್ಣಾಂಕಕ್ಕೆ %d, ಪಠ್ಯಕ್ಕೆ %s, ಎರಡು ದಶಮಾಂಶಕ್ಕೆ %.2f, ಅಕ್ಷರಕ್ಕೆ %c). String.format ಅದೇ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್‌ಗಳಿಂದ ಮುದ್ರಿಸುವ ಬದಲು ಸ್ಟ್ರಿಂಗ್ ಕಟ್ಟುತ್ತದೆ. Scanner ನಲ್ಲಿ nextInt(), nextDouble(), ಒಂದು ಪದಕ್ಕೆ next() ಮತ್ತು ಸಾಲಿನ ಉಳಿದ ಭಾಗಕ್ಕೆ nextLine() ಇವೆ. ಪ್ರಸಿದ್ಧ ಮೋಸ: nextInt() ಮತ್ತು nextDouble() ಸಾಲಿನ ಕೊನೆಯವರೆಗೆ ಓದದೆ ನಿಲ್ಲುತ್ತವೆ, ಆದ್ದರಿಂದ ಮುಂದಿನ nextLine() ಖಾಲಿ ಸ್ಟ್ರಿಂಗ್ ಕೊಡುತ್ತದೆ — ಮೊದಲು ಒಂದು ಹೆಚ್ಚುವರಿ nextLine() ನಿಂದ ಆ ಉಳಿದ ಹೊಸ ಸಾಲನ್ನು ತೆಗೆಯಬೇಕು.',
          why: 'ಪ್ರತಿ ಕೋಡಿಂಗ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಇನ್‌ಪುಟ್ ಅನ್ನು ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್‌ನಿಂದ ಕೊಟ್ಟು ನಿಮ್ಮ ಔಟ್‌ಪುಟ್ ಅನ್ನು ಅಕ್ಷರಕ್ಕೆ ಅಕ್ಷರ ಹೋಲಿಸುತ್ತದೆ. Scanner ಮತ್ತು printf ನಿಖರವಾಗಿ ಗೊತ್ತಿದ್ದರೆ "ತರ್ಕ ಸರಿ ಇದೆ" ಎಂಬುದು "ಆಕ್ಸೆಪ್ಟ್ ಆಗಿದೆ" ಆಗುತ್ತದೆ: ಒಂದು ಕಾಣೆಯಾದ ಹೊಸ ಸಾಲು, ಒಂದು ಹೆಚ್ಚುವರಿ ಪ್ರಾಂಪ್ಟ್ ಅಥವಾ ಖಾಲಿ nextLine() ಸಾಕು ಉತ್ತರ ತಪ್ಪಾಗಲು.',
          real: 'ಬಿಲ್ಲಿಂಗ್ CLI ಒಂದು ವಸ್ತುವಿನ ಹೆಸರನ್ನು next() ನಿಂದ, ಸಂಖ್ಯೆಯನ್ನು nextInt() ನಿಂದ ಮತ್ತು ಬೆಲೆಯನ್ನು nextDouble() ನಿಂದ ಓದಿ printf("Total: %.2f\\n", total) ನಿಂದ ರಸೀದಿ ಮುದ್ರಿಸುತ್ತದೆ. ಬಹುತೇಕ ಸ್ಪರ್ಧಾತ್ಮಕ ಪ್ರೋಗ್ರಾಮಿಂಗ್ Java ಟೆಂಪ್ಲೇಟ್‌ಗಳ ಮೊದಲ ಸಾಲುಗಳು ಇದೇ ಮೂರು ಕರೆಗಳೇ.',
          how: 'ಮೇಲೆ `import java.util.Scanner;` ಸೇರಿಸಿ, ನಂತರ main ಒಳಗೆ `Scanner sc = new Scanner(System.in);`. ಇನ್‌ಪುಟ್‌ನಲ್ಲಿರುವುದನ್ನು ನೋಡಿ ಓದಿ: ಪೂರ್ಣಾಂಕಕ್ಕೆ nextInt(), ದಶಮಾಂಶಕ್ಕೆ nextDouble(), ಸ್ಪೇಸ್ ಇಲ್ಲದ ಒಂದು ಪದಕ್ಕೆ next(), ಪೂರ್ಣ ಸಾಲಿಗೆ nextLine(). ಸಂಖ್ಯೆ ಓದಿದ ಮೇಲೆ ಮುಂದಿನ nextLine() ಗೂ ಮೊದಲು ಒಮ್ಮೆ sc.nextLine() ಕರೆಯಿರಿ. ಸರಳ ಪಠ್ಯಕ್ಕೆ System.out.println, ದಶಮಾಂಶ ನಿಖರವಾಗಿ ಬೇಕಾದಾಗ System.out.printf("Average: %.2f\\n", avg). ಮರುಬಳಕೆಯ ಪಠ್ಯಕ್ಕೆ String.format("User %s scored %d", name, score). ಕೊನೆಗೆ sc.close().',
          rules: [
            'java.util.Scanner ಇಂಪೋರ್ಟ್ ಮಾಡಿ ಮತ್ತು ಓದುವ ಮೊದಲು System.in ಮೇಲೆ ಒಂದೇ Scanner ಸೃಷ್ಟಿಸಿ.',
            'nextInt() ಮತ್ತು nextDouble() ಒಂದು ಟೋಕನ್ ಓದುತ್ತವೆ; next() ಒಂದು ಪದ; nextLine() ಸಾಲಿನ ಕೊನೆಯವರೆಗೆ ಎಲ್ಲವನ್ನೂ ಓದುತ್ತದೆ.',
            'nextInt() ಅಥವಾ nextDouble() ನಂತರ nextLine() ನಿಜವಾದ ಪಠ್ಯ ಓದಬೇಕಾದರೆ ಒಂದು ಹೆಚ್ಚುವರಿ sc.nextLine() ಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ ಅದು "" ಕೊಡುತ್ತದೆ.',
            'printf ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್: %d ಪೂರ್ಣಾಂಕ, %s ಸ್ಟ್ರಿಂಗ್, %.2f ಎರಡು ದಶಮಾಂಶ, %c ಅಕ್ಷರ; ನಿರ್ಣಯಿತ ಕೋಡ್‌ನಲ್ಲಿ ಹೊಸ ಸಾಲಿಗೆ \\n ಬರೆಯಿರಿ.',
            'ನಿರ್ಣಯಿತ ಪ್ರೋಗ್ರಾಂಗಳು ಬೇಕಾದ ಔಟ್‌ಪುಟ್ ಮಾತ್ರ ಮುದ್ರಿಸಬೇಕು — "Enter age: " ನಂತಹ ಪ್ರಾಂಪ್ಟ್ ಎಂದೂ ಬೇಡ.',
            'ಕೊನೆಗೆ System.in ಬಿಡುಗಡೆ ಮಾಡಲು sc.close() ಕರೆಯಿರಿ.',
          ],
          mistakes: [
            'ಓದುವ ಮೊದಲು "Enter your name: " ಮುದ್ರಿಸುವುದು — ನಿರ್ಣಾಯಕ ಔಟ್‌ಪುಟ್ ಅನ್ನು ನಿಖರವಾಗಿ ಹೋಲಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಪ್ರಾಂಪ್ಟ್ ಉತ್ತರವನ್ನೇ ತಪ್ಪಾಗಿಸುತ್ತದೆ.',
            'ಹೆಚ್ಚುವರಿ nextLine() ಇಲ್ಲದೆ nextInt() ಮತ್ತು nextLine() ಮಿಶ್ರಿಸುವುದು — ಹೆಸರು ಖಾಲಿ ಸಾಲಾಗಿ ಓದುತ್ತದೆ ಮತ್ತು ಔಟ್‌ಪುಟ್ ಖಾಲಿಯಾಗುತ್ತದೆ.',
            'double ಗೆ %d (IllegalFormatConversionException) ಅಥವಾ int ಗೆ %f ಬಳಸುವುದು — double ಗೆ %.2f ಮತ್ತು int ಗೆ %d ಬಳಸಿ.',
          ],
        },
      },
      visual: {
        type: 'io',
        title: 'stdin → Scanner → variables → printf → stdout',
        titleKn: 'stdin → Scanner → ವೇರಿಯೇಬಲ್ → printf → stdout',
        steps: [
          { label: 'stdin arrives', labelKn: 'stdin ಬರುತ್ತದೆ', detail: 'The judge writes your input into standard input as one stream of characters, newlines included: Asha\\n19\\n8.456\\nMysuru', detailKn: 'ನಿರ್ಣಾಯಕ ಇನ್‌ಪುಟ್ ಅನ್ನು ಸ್ಟ್ಯಾಂಡರ್ಡ್ ಇನ್‌ಪುಟ್‌ಗೆ ಅಕ್ಷರಗಳ ಒಂದೇ ಸ್ಟ್ರೀಮ್ ಆಗಿ ಬರೆಯುತ್ತದೆ, ಹೊಸ ಸಾಲುಗಳೂ ಸೇರಿ: Asha\\n19\\n8.456\\nMysuru', values: ['stdin stream', 'Scanner token buffer', 'name, age, cgpa, city', 'printf format', 'stdout'], highlight: [0] },
          { label: 'Scanner splits tokens', labelKn: 'Scanner ಟೋಕನ್ ಆಗಿ ವಿಭಜಿಸುತ್ತದೆ', detail: 'nextLine() takes the rest of the current line; nextInt() and nextDouble() skip whitespace and take one token, leaving the line break behind.', detailKn: 'nextLine() ಈಗಿನ ಸಾಲಿನ ಉಳಿದ ಭಾಗ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ; nextInt() ಮತ್ತು nextDouble() ಸ್ಪೇಸ್ ದಾಟಿ ಒಂದು ಟೋಕನ್ ತೆಗೆದುಕೊಂಡು ಸಾಲಿನ ಕೊನೆಯನ್ನು ಬಿಟ್ಟುಬಿಡುತ್ತವೆ.', values: ['stdin stream', 'Scanner token buffer', 'name, age, cgpa, city', 'printf format', 'stdout'], highlight: [1] },
          { label: 'The leftover newline', labelKn: 'ಉಳಿದ ಹೊಸ ಸಾಲು', detail: 'After nextDouble() the buffer still holds the line break, so a direct nextLine() returns "". One extra sc.nextLine() consumes it and the city is read correctly.', detailKn: 'nextDouble() ನಂತರ ಬಫರ್‌ನಲ್ಲಿ ಸಾಲಿನ ಕೊನೆ ಉಳಿದಿದೆ, ಆದ್ದರಿಂದ ನೇರ nextLine() "" ಕೊಡುತ್ತದೆ. ಒಂದು ಹೆಚ್ಚುವರಿ sc.nextLine() ಅದನ್ನು ತೆಗೆದು city ಸರಿಯಾಗಿ ಓದುತ್ತದೆ.', values: ['stdin stream', 'Scanner token buffer', 'name, age, cgpa, city', 'printf format', 'stdout'], highlight: [1, 2] },
          { label: 'printf formats output', labelKn: 'printf ಔಟ್‌ಪುಟ್ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡುತ್ತದೆ', detail: 'printf("CGPA: %.2f\\n", cgpa) writes CGPA: 8.46 — the placeholder decides the layout, so decimals are exact.', detailKn: 'printf("CGPA: %.2f\\n", cgpa) ಎಂಬುದು CGPA: 8.46 ಬರೆಯುತ್ತದೆ — ಲೇಔಟ್ ಅನ್ನು ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ನಿರ್ಧರಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ದಶಮಾಂಶ ನಿಖರ.', values: ['stdin stream', 'Scanner token buffer', 'name, age, cgpa, city', 'printf format', 'stdout'], highlight: [3, 4] },
        ],
      },
      code: {
        syntax: `import java.util.Scanner;

Scanner sc = new Scanner(System.in);
int n = sc.nextInt();  String word = sc.next();  String line = sc.nextLine();
double d = sc.nextDouble();  sc.close();

System.out.println("text");                    // text + newline
System.out.print("text");                      // text, no newline
System.out.printf("Age: %d CGPA: %.2f\\n", age, cgpa);   // formatted
String s = String.format("%s-%d", "M1", 7);   // build a String instead`,
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int age = sc.nextInt();
        double cgpa = sc.nextDouble();
        sc.nextLine();
        String city = sc.nextLine();
        System.out.println("Name: " + name);
        System.out.printf("Age: %d\\n", age);
        System.out.printf("CGPA: %.2f\\n", cgpa);
        System.out.println(String.format("City: %s", city));
        sc.close();
    }
}`,
        stdin: 'Asha\n19\n8.456\nMysuru',
        output: 'Name: Asha\nAge: 19\nCGPA: 8.46\nCity: Mysuru',
        explain: [
          { line: 1, en: 'Scanner lives in java.util, so the import is required. Without it javac reports cannot find symbol: class Scanner.', kn: 'Scanner ಇರುವುದು java.util ನಲ್ಲಿ, ಆದ್ದರಿಂದ import ಕಡ್ಡಾಯ. ಅದಿಲ್ಲದಿದ್ದರೆ javac cannot find symbol: class Scanner ಎನ್ನುತ್ತದೆ.' },
          { line: 3, en: 'The public class Main, matching the file name Main.java.', kn: 'public class Main, ಫೈಲ್ ಹೆಸರು Main.java ಗೆ ಹೊಂದುತ್ತದೆ.' },
          { line: 4, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 5, en: 'One Scanner wraps System.in. Create it once and reuse it for every read.', kn: 'ಒಂದೇ Scanner System.in ಅನ್ನು ಸುತ್ತುತ್ತದೆ. ಒಮ್ಮೆ ಸೃಷ್ಟಿಸಿ ಎಲ್ಲ ಓದಿಗೂ ಬಳಸಿ.' },
          { line: 6, en: 'nextLine() reads the whole first line "Asha" — correct here because this is the first read, so the buffer starts at the beginning of the line.', kn: 'nextLine() ಮೊದಲ ಸಾಲಿನ ಪೂರ್ತಿ "Asha" ಓದುತ್ತದೆ — ಇದು ಮೊದಲ ಓದು ಆದ್ದರಿಂದ ಸರಿ, ಬಫರ್ ಸಾಲಿನ ಆರಂಭದಲ್ಲೇ ಇದೆ.' },
          { line: 7, en: 'nextInt() skips the line break after Asha and reads 19. The line break that follows 19 stays in the buffer.', kn: 'nextInt() Asha ನಂತರದ ಹೊಸ ಸಾಲನ್ನು ದಾಟಿ 19 ಓದುತ್ತದೆ. 19 ನಂತರದ ಹೊಸ ಸಾಲು ಬಫರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.' },
          { line: 8, en: 'nextDouble() reads 8.456 the same way, again leaving its line break in the buffer.', kn: 'nextDouble() ಅದೇ ರೀತಿ 8.456 ಓದುತ್ತದೆ ಮತ್ತು ತನ್ನ ಹೊಸ ಸಾಲನ್ನು ಬಫರ್‌ನಲ್ಲಿ ಬಿಡುತ್ತದೆ.' },
          { line: 9, en: 'This extra nextLine() consumes that leftover line break. Without it the next line would read "" instead of "Mysuru".', kn: 'ಈ ಹೆಚ್ಚುವರಿ nextLine() ಆ ಉಳಿದ ಹೊಸ ಸಾಲನ್ನು ತೆಗೆಯುತ್ತದೆ. ಅದಿಲ್ಲದಿದ್ದರೆ ಮುಂದಿನ ಸಾಲು "Mysuru" ಬದಲು "" ಓದುತ್ತಿತ್ತು.' },
          { line: 10, en: 'Now nextLine() starts at a real line and reads the whole city name, spaces included.', kn: 'ಈಗ nextLine() ನಿಜವಾದ ಸಾಲಿನಿಂದ ಆರಂಭಿಸಿ ಊರಿನ ಪೂರ್ತಿ ಹೆಸರು, ಸ್ಪೇಸ್ ಸೇರಿದಂತೆ, ಓದುತ್ತದೆ.' },
          { line: 11, en: 'println concatenates the label with the String name and ends the line.', kn: 'println ಲೇಬಲ್ ಅನ್ನು ಸ್ಟ್ರಿಂಗ್ name ಜೊತೆ ಜೋಡಿಸಿ ಸಾಲು ಮುಗಿಸುತ್ತದೆ.' },
          { line: 12, en: 'printf puts the int age into %d: Age: 19.', kn: 'printf int age ಅನ್ನು %d ಗೆ ಇಡುತ್ತದೆ: Age: 19.' },
          { line: 13, en: '%.2f rounds the double to two decimals: 8.456 becomes 8.46.', kn: '%.2f double ಅನ್ನು ಎರಡು ದಶಮಾಂಶಕ್ಕೆ ರೌಂಡ್ ಮಾಡುತ್ತದೆ: 8.456 → 8.46.' },
          { line: 14, en: 'String.format builds the same text as printf but returns it as a String, which println then prints.', kn: 'String.format printf ನಂತೆಯೇ ಪಠ್ಯ ಕಟ್ಟುತ್ತದೆ ಆದರೆ ಅದನ್ನು ಸ್ಟ್ರಿಂಗ್ ಆಗಿ ಮರಳಿಸುತ್ತದೆ, ನಂತರ println ಅದನ್ನು ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 15, en: 'Closes the Scanner and releases System.in.', kn: 'Scanner ಮುಚ್ಚಿ System.in ಬಿಡುಗಡೆ ಮಾಡುತ್ತದೆ.' },
          { line: 16, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 17, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        execution: [
          { en: 'The program starts with the whole input already sitting in System.in: Asha\\n19\\n8.456\\nMysuru.', kn: 'ಪ್ರೋಗ್ರಾಂ ಆರಂಭವಾಗುವಾಗಲೇ ಇಡೀ ಇನ್‌ಪುಟ್ System.in ನಲ್ಲಿ ಇರುತ್ತದೆ: Asha\\n19\\n8.456\\nMysuru.' },
          { en: 'nextLine() returns "Asha"; nextInt() returns 19 and stops before the newline; nextDouble() returns 8.456 and stops before its newline.', kn: 'nextLine() "Asha" ಕೊಡುತ್ತದೆ; nextInt() 19 ಕೊಡುತ್ತದೆ ಮತ್ತು ಹೊಸ ಸಾಲಿಗೂ ಮೊದಲು ನಿಲ್ಲುತ್ತದೆ; nextDouble() 8.456 ಕೊಡುತ್ತದೆ ಮತ್ತು ತನ್ನ ಹೊಸ ಸಾಲಿಗೂ ಮೊದಲು ನಿಲ್ಲುತ್ತದೆ.' },
          { en: 'The extra nextLine() swallows the empty remainder of the 8.456 line, so the next nextLine() returns "Mysuru".', kn: 'ಹೆಚ್ಚುವರಿ nextLine() 8.456 ಸಾಲಿನ ಖಾಲಿ ಉಳಿದ ಭಾಗವನ್ನು ನುಂಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಮುಂದಿನ nextLine() "Mysuru" ಕೊಡುತ್ತದೆ.' },
          { en: 'Printing them in order gives Name: Asha, Age: 19, CGPA: 8.46, City: Mysuru.', kn: 'ಅವನ್ನು ಕ್ರಮವಾಗಿ ಮುದ್ರಿಸಿದರೆ Name: Asha, Age: 19, CGPA: 8.46, City: Mysuru.' },
        ],
        mistakes: [
          { bad: 'int age = sc.nextInt();\nString name = sc.nextLine();   // name is ""', good: 'int age = sc.nextInt();\nsc.nextLine();                 // consume the leftover newline\nString name = sc.nextLine();', en: 'nextInt() leaves the line break in the buffer, so the following nextLine() immediately sees end-of-line and returns an empty String.', kn: 'nextInt() ಸಾಲಿನ ಕೊನೆಯನ್ನು ಬಫರ್‌ನಲ್ಲಿ ಬಿಡುತ್ತದೆ, ಆದ್ದರಿಂದ ಮುಂದಿನ nextLine() ತಕ್ಷಣ ಸಾಲಿನ ಕೊನೆ ಕಂಡು ಖಾಲಿ ಸ್ಟ್ರಿಂಗ್ ಕೊಡುತ್ತದೆ.' },
          { bad: 'System.out.println("Enter age:");\nint age = sc.nextInt();', good: 'int age = sc.nextInt();\nSystem.out.println("Age: " + age);', en: 'Prompts are for interactive programs only. A judge compares stdout exactly, so the prompt text becomes a wrong answer.', kn: 'ಪ್ರಾಂಪ್ಟ್ ಇಂಟರಾಕ್ಟಿವ್ ಪ್ರೋಗ್ರಾಂಗೆ ಮಾತ್ರ. ನಿರ್ಣಾಯಕ ಔಟ್‌ಪುಟ್ ಅನ್ನು ನಿಖರವಾಗಿ ಹೋಲಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಪ್ರಾಂಪ್ಟ್ ಪಠ್ಯವೇ ತಪ್ಪು ಉತ್ತರ.' },
          { bad: 'System.out.printf("Average: %d\\n", average);   // average is a double', good: 'System.out.printf("Average: %.2f\\n", average);', en: 'The placeholder type must match the argument, otherwise printf throws IllegalFormatConversionException at runtime.', kn: 'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟೈಪ್ ಆರ್ಗ್ಯುಮೆಂಟ್‌ಗೆ ಹೊಂದಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ printf ರನ್ ಟೈಮ್‌ನಲ್ಲಿ IllegalFormatConversionException ಎಸೆಯುತ್ತದೆ.' },
        ],
        debug: { en: 'If your program prints nothing or throws InputMismatchException, check the shape of the input against your reads: nextInt() fails on "1.5" or on a word, nextDouble() fails on a word, and a missing nextLine() shows up as a blank line in the output. Print a marker after each read (System.out.println("got " + name);) to see which read went wrong, then remove the markers. For formatting bugs the exception names the conversion, e.g. "Conversion = \'d\'".', kn: 'ಪ್ರೋಗ್ರಾಂ ಏನೂ ಮುದ್ರಿಸದಿದ್ದರೆ ಅಥವಾ InputMismatchException ಬಂದರೆ, ನಿಮ್ಮ ಓದಿಗೆ ಹೋಲಿಸಿ ಇನ್‌ಪುಟ್‌ನ ರೂಪ ನೋಡಿ: nextInt() "1.5" ಅಥವಾ ಪದದಲ್ಲಿ ವಿಫಲವಾಗುತ್ತದೆ, nextDouble() ಪದದಲ್ಲಿ ವಿಫಲವಾಗುತ್ತದೆ ಮತ್ತು ಕಾಣೆಯಾದ nextLine() ಔಟ್‌ಪುಟ್‌ನಲ್ಲಿ ಖಾಲಿ ಸಾಲಾಗಿ ಕಾಣಿಸುತ್ತದೆ. ಪ್ರತಿ ಓದಿನ ನಂತರ ಗುರುತು ಮುದ್ರಿಸಿ (System.out.println("got " + name);) ಯಾವ ಓದು ತಪ್ಪಿತು ಎಂದು ನೋಡಿ, ನಂತರ ಆ ಗುರುತುಗಳನ್ನು ತೆಗೆಯಿರಿ. ಫಾರ್ಮ್ಯಾಟ್ ದೋಷದಲ್ಲಿ ಎಕ್ಸೆಪ್ಶನ್ ಕನ್ವರ್ಶನ್ ಹೆಸರಿಸುತ್ತದೆ, ಉದಾ. "Conversion = \'d\'".' },
        tryIt: { en: 'Delete line 9 and run again with the same input — City: is printed with nothing after it. Then put the deletion back, add an int read for a roll number after city, and print it with %d. Finally change %.2f to %.3f and see how the rounding changes.', kn: '9ನೇ ಸಾಲು ಅಳಿಸಿ ಅದೇ ಇನ್‌ಪುಟ್‌ನೊಂದಿಗೆ ಓಡಿಸಿ — City: ನಂತರ ಏನೂ ಮುದ್ರಣವಾಗುವುದಿಲ್ಲ. ನಂತರ ಅದನ್ನು ಮರಳಿ ಹಾಕಿ, city ನಂತರ ರೋಲ್ ನಂಬರ್‌ಗಾಗಿ ಒಂದು int ಓದು ಸೇರಿಸಿ %d ನಿಂದ ಮುದ್ರಿಸಿ. ಕೊನೆಗೆ %.2f ಅನ್ನು %.3f ಆಗಿ ಬದಲಿಸಿ ರೌಂಡಿಂಗ್ ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ ನೋಡಿ.' },
      },
      teacher: {
        problem: { en: 'Read an item name (one word), a quantity (integer) and a price per unit (decimal) from one line. Print a three-line receipt: Item: <name>, Quantity: <qty>, Total: <price with two decimals>.', kn: 'ಒಂದೇ ಸಾಲಿನಿಂದ ವಸ್ತುವಿನ ಹೆಸರು (ಒಂದು ಪದ), ಸಂಖ್ಯೆ (ಪೂರ್ಣಾಂಕ) ಮತ್ತು ಒಂದು ಘಟಕದ ಬೆಲೆ (ದಶಮಾಂಶ) ಓದಿ. ಮೂರು ಸಾಲಿನ ರಸೀದಿ ಮುದ್ರಿಸಿ: Item: <name>, Quantity: <qty>, Total: <ಎರಡು ದಶಮಾಂಶದ ಬೆಲೆ>.' },
        inputExample: 'Pen 12 5.50',
        outputExample: 'Item: Pen\nQuantity: 12\nTotal: 66.00',
        thinking: [
          { title: 'Match reads to tokens', titleKn: 'ಟೋಕನ್‌ಗಳಿಗೆ ಓದುಗಳನ್ನು ಹೊಂದಿಸಿ', en: 'The input is one line with three tokens separated by spaces, so I should not use nextLine() for the name — next() takes exactly the first token "Pen".', kn: 'ಇನ್‌ಪುಟ್ ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಸ್ಪೇಸ್‌ನಿಂದ ಬೇರ್ಪಟ್ಟ ಮೂರು ಟೋಕನ್‌ಗಳು, ಆದ್ದರಿಂದ ಹೆಸರಿಗೆ nextLine() ಬೇಡ — next() ನಿಖರವಾಗಿ ಮೊದಲ ಟೋಕನ್ "Pen" ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ.' },
          { title: 'Types decide the readers', titleKn: 'ಟೈಪ್‌ಗಳೇ ಓದುವವನ್ನು ನಿರ್ಧರಿಸುತ್ತವೆ', en: 'Quantity is a whole number so nextInt(), price has decimals so nextDouble(). The total is quantity * price, which is int * double = double.', kn: 'ಸಂಖ್ಯೆ ಪೂರ್ಣಾಂಕ ಆದ್ದರಿಂದ nextInt(), ಬೆಲೆ ದಶಮಾಂಶ ಆದ್ದರಿಂದ nextDouble(). ಒಟ್ಟು = quantity * price = int * double = double.' },
          { title: 'Format the money', titleKn: 'ಹಣವನ್ನು ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿ', en: 'Money must show 66.00, not 66.0, so the last line uses printf with %.2f. Labels stay plain println.', kn: 'ಹಣ 66.0 ಅಲ್ಲ, 66.00 ಆಗಿ ಕಾಣಬೇಕು, ಆದ್ದರಿಂದ ಕೊನೆಯ ಸಾಲು %.2f ಜೊತೆ printf ಬಳಸುತ್ತದೆ. ಲೇಬಲ್‌ಗಳು ಸಾಮಾನ್ಯ println.' },
        ],
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String item = sc.next();
        int quantity = sc.nextInt();
        double price = sc.nextDouble();
        double total = quantity * price;
        System.out.println("Item: " + item);
        System.out.println("Quantity: " + quantity);
        System.out.printf("Total: %.2f\\n", total);
        sc.close();
    }
}`,
        stdin: 'Pen 12 5.50',
        expected: 'Item: Pen\nQuantity: 12\nTotal: 66.00',
        explain: [
          { line: 1, en: 'Imports Scanner from java.util.', kn: 'java.util ನಿಂದ Scanner ಇಂಪೋರ್ಟ್ ಮಾಡುತ್ತದೆ.' },
          { line: 3, en: 'The public class Main, matching Main.java.', kn: 'public class Main, Main.java ಗೆ ಹೊಂದುತ್ತದೆ.' },
          { line: 4, en: 'The entry point the JVM calls.', kn: 'JVM ಕರೆಯುವ ಎಂಟ್ರಿ ಪಾಯಿಂಟ್.' },
          { line: 5, en: 'Creates the Scanner over System.in.', kn: 'System.in ಮೇಲೆ Scanner ಸೃಷ್ಟಿಸುತ್ತದೆ.' },
          { line: 6, en: 'next() reads one word and stops at the space: "Pen".', kn: 'next() ಒಂದು ಪದ ಓದಿ ಸ್ಪೇಸ್‌ನಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ: "Pen".' },
          { line: 7, en: 'nextInt() skips the space and reads 12.', kn: 'nextInt() ಸ್ಪೇಸ್ ದಾಟಿ 12 ಓದುತ್ತದೆ.' },
          { line: 8, en: 'nextDouble() reads 5.50 as a double. Because every read used token methods, no leftover-newline problem appears.', kn: 'nextDouble() 5.50 ಅನ್ನು double ಆಗಿ ಓದುತ್ತದೆ. ಎಲ್ಲ ಓದುಗಳೂ ಟೋಕನ್ ಮೆಥಡ್‌ಗಳಾದ್ದರಿಂದ ಉಳಿದ ಹೊಸ ಸಾಲಿನ ತೊಂದರೆ ಇಲ್ಲ.' },
          { line: 9, en: 'int * double promotes the int, so total = 12 * 5.50 = 66.0.', kn: 'int * double int ಅನ್ನು ಉನ್ನತಿಗೊಳಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ total = 12 * 5.50 = 66.0.' },
          { line: 10, en: 'Prints the label and the name: Item: Pen.', kn: 'ಲೇಬಲ್ ಮತ್ತು ಹೆಸರು ಮುದ್ರಿಸುತ್ತದೆ: Item: Pen.' },
          { line: 11, en: 'Prints Quantity: 12.', kn: 'Quantity: 12 ಮುದ್ರಿಸುತ್ತದೆ.' },
          { line: 12, en: '%.2f turns 66.0 into 66.00 — exactly the two decimals a price needs.', kn: '%.2f 66.0 ಅನ್ನು 66.00 ಆಗಿ ಮಾಡುತ್ತದೆ — ಬೆಲೆಗೆ ಬೇಕಾದ ನಿಖರ ಎರಡು ದಶಮಾಂಶ.' },
          { line: 13, en: 'Closes the Scanner.', kn: 'Scanner ಮುಚ್ಚುತ್ತದೆ.' },
          { line: 14, en: 'Closes main.', kn: 'main ಮುಗಿಯುತ್ತದೆ.' },
          { line: 15, en: 'Closes the class.', kn: 'ಕ್ಲಾಸ್ ಮುಗಿಯುತ್ತದೆ.' },
        ],
        verify: { en: 'Run with Pen 12 5.50 and compare letter by letter: Item: Pen, Quantity: 12, Total: 66.00. Then try 1 Pen at 5.50 → Total: 5.50 and 3 Pens at 2.40 → Total: 7.20. If you see 66.0 the format is missing %.2f.', kn: 'Pen 12 5.50 ನೊಂದಿಗೆ ಓಡಿಸಿ ಅಕ್ಷರಕ್ಕೆ ಅಕ್ಷರ ಹೋಲಿಸಿ: Item: Pen, Quantity: 12, Total: 66.00. ನಂತರ 1 ವಸ್ತು 5.50 → Total: 5.50 ಮತ್ತು 3 ವಸ್ತು 2.40 → Total: 7.20 ಪ್ರಯತ್ನಿಸಿ. 66.0 ಕಂಡರೆ %.2f ಫಾರ್ಮ್ಯಾಟ್ ಕಾಣೆಯಾಗಿದೆ.' },
        why: { en: 'Each read matches the kind of value in the stream: next() for a word, nextInt() for a whole number, nextDouble() for a decimal. Since every read here is a token read, the leftover newline never matters, and printf keeps the money at exactly two decimals.', kn: 'ಪ್ರತಿ ಓದೂ ಸ್ಟ್ರೀಮ್‌ನಲ್ಲಿರುವ ಮೌಲ್ಯದ ಬಗೆಗೆ ಹೊಂದುತ್ತದೆ: ಪದಕ್ಕೆ next(), ಪೂರ್ಣಾಂಕಕ್ಕೆ nextInt(), ದಶಮಾಂಶಕ್ಕೆ nextDouble(). ಇಲ್ಲಿ ಎಲ್ಲ ಓದುಗಳೂ ಟೋಕನ್ ಓದು ಆದ್ದರಿಂದ ಉಳಿದ ಹೊಸ ಸಾಲು ಪ್ರಶ್ನೆಯೇ ಆಗುವುದಿಲ್ಲ, ಮತ್ತು printf ಹಣವನ್ನು ನಿಖರ ಎರಡು ದಶಮಾಂಶದಲ್ಲಿಡುತ್ತದೆ.' },
        check: {
          question: { en: 'The input is one line: `Asha 19`. You write String name = sc.next(); int age = sc.nextInt();. What do you get?', kn: 'ಇನ್‌ಪುಟ್ ಒಂದೇ ಸಾಲು: `Asha 19`. ನೀವು String name = sc.next(); int age = sc.nextInt(); ಬರೆಯುತ್ತೀರಿ. ಏನು ಸಿಗುತ್ತದೆ?' },
          options: ['name = "Asha" and age = 19, because both calls read tokens and skip spaces', 'name = "Asha 19" and the nextInt() throws an exception', 'name = "Asha" and age = 0 because nextInt() cannot read after next()', 'A compile-time error: next() must be followed by nextLine()'],
          optionsKn: ['name = "Asha" ಮತ್ತು age = 19, ಏಕೆಂದರೆ ಎರಡೂ ಕರೆಗಳು ಟೋಕನ್ ಓದಿ ಸ್ಪೇಸ್ ದಾಟುತ್ತವೆ', 'name = "Asha 19" ಮತ್ತು nextInt() ಎಕ್ಸೆಪ್ಶನ್ ಎಸೆಯುತ್ತದೆ', 'name = "Asha" ಮತ್ತು age = 0, ಏಕೆಂದರೆ next() ನಂತರ nextInt() ಓದಲಾರದು', 'ಕಂಪೈಲ್ ದೋಷ: next() ನಂತರ nextLine() ಬೇಕು'],
          answer: 0,
          explain: { en: 'next() stops at whitespace and nextInt() skips whitespace first, so token reads mix freely. Only nextLine() cares about the leftover line break.', kn: 'next() ಸ್ಪೇಸ್‌ನಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ ಮತ್ತು nextInt() ಮೊದಲು ಸ್ಪೇಸ್ ದಾಟುತ್ತದೆ, ಆದ್ದರಿಂದ ಟೋಕನ್ ಓದುಗಳನ್ನು ಮುಕ್ತವಾಗಿ ಮಿಶ್ರಿಸಬಹುದು. ಉಳಿದ ಹೊಸ ಸಾಲನ್ನು ಲೆಕ್ಕಿಸುವುದು nextLine() ಮಾತ್ರ.' },
        },
      },
      mastery: {
        passPercent: 80,
        questions: [
          { kind: 'MCQ', prompt: { en: 'Which import makes Scanner available?', kn: 'Scanner ಲಭ್ಯವಾಗಲು ಯಾವ import ಬೇಕು?' }, options: ['import java.util.Scanner;', 'import java.io.Scanner;', 'import java.Scanner;', 'none — Scanner is in java.lang'], answer: 0, explain: { en: 'Scanner is in the java.util package; java.io has streams and readers, not Scanner.', kn: 'Scanner ಇರುವುದು java.util ಪ್ಯಾಕೇಜ್‌ನಲ್ಲಿ; java.io ನಲ್ಲಿ ಸ್ಟ್ರೀಮ್ ಮತ್ತು ರೀಡರ್‌ಗಳಿವೆ, Scanner ಇಲ್ಲ.' }, tag: 'import' },
          { kind: 'MCQ', prompt: { en: 'You already ran int n = sc.nextInt(); and the next line of input holds the full name "Asha Rao". What reads that name correctly?', kn: 'ನೀವು ಈಗಾಗಲೇ int n = sc.nextInt(); ಓಡಿಸಿದ್ದೀರಿ ಮತ್ತು ಮುಂದಿನ ಸಾಲಿನಲ್ಲಿ "Asha Rao" ಎಂಬ ಪೂರ್ಣ ಹೆಸರಿದೆ. ಆ ಹೆಸರನ್ನು ಸರಿಯಾಗಿ ಓದುವುದು ಯಾವುದು?' }, options: ['String name = sc.nextLine(); directly', 'sc.nextLine(); then String name = sc.nextLine();', 'String name = sc.next();', 'String name = sc.nextString();'], answer: 1, explain: { en: 'nextInt() leaves its line break in the buffer; the first nextLine() consumes that empty remainder and the second one returns "Asha Rao".', kn: 'nextInt() ತನ್ನ ಹೊಸ ಸಾಲನ್ನು ಬಫರ್‌ನಲ್ಲಿ ಬಿಡುತ್ತದೆ; ಮೊದಲ nextLine() ಆ ಖಾಲಿ ಉಳಿದ ಭಾಗವನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ ಮತ್ತು ಎರಡನೇ nextLine() "Asha Rao" ಕೊಡುತ್ತದೆ.' }, tag: 'nextLine' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed? System.out.printf("%.2f", 3.14159);', kn: 'System.out.printf("%.2f", 3.14159); ಏನು ಮುದ್ರಿಸುತ್ತದೆ?' }, options: ['3.14', '3.14159', '3.1', '3.142'], answer: 0, explain: { en: '%.2f prints exactly two digits after the point and rounds: 3.14159 → 3.14.', kn: '%.2f ದಶಮಾಂಶದ ನಂತರ ನಿಖರ ಎರಡು ಅಂಕಿ ಮುದ್ರಿಸಿ ರೌಂಡ್ ಮಾಡುತ್ತದೆ: 3.14159 → 3.14.' }, tag: 'printf' },
          { kind: 'OUTPUT', prompt: { en: 'What is printed? System.out.println(String.format("%s-%d", "M1", 7));', kn: 'System.out.println(String.format("%s-%d", "M1", 7)); ಏನು ಮುದ್ರಿಸುತ್ತದೆ?' }, options: ['M1 7', 'M1-7', 'M1%d', 'M1'], answer: 1, explain: { en: 'String.format fills %s with M1 and %d with 7, keeping the hyphen between them, and println prints the result.', kn: 'String.format %s ಗೆ M1 ಮತ್ತು %d ಗೆ 7 ಇಟ್ಟು ನಡುವಿನ ಹೈಫನ್ ಉಳಿಸುತ್ತದೆ, ನಂತರ println ಫಲಿತಾಂಶ ಮುದ್ರಿಸುತ್ತದೆ.' }, tag: 'format' },
          { kind: 'MCQ', prompt: { en: 'Why must a judged program never print "Enter your number: "?', kn: 'ನಿರ್ಣಾಯಕ ಪ್ರೋಗ್ರಾಂ "Enter your number: " ಯಾಕೆ ಮುದ್ರಿಸಬಾರದು?' }, options: ['Because the judge compares stdout exactly, so the prompt text becomes part of your (wrong) answer', 'Because System.out cannot print text before reading', 'Because Scanner blocks forever after a prompt', 'Because prompts must use %n instead of \\n'], answer: 0, explain: { en: 'Judges compare output token by token or line by line; extra prompt text means the expected output is never matched.', kn: 'ನಿರ್ಣಾಯಕ ವ್ಯವಸ್ಥೆ ಔಟ್‌ಪುಟ್ ಅನ್ನು ಟೋಕನ್‌ವಾರು ಅಥವಾ ಸಾಲುವಾರು ಹೋಲಿಸುತ್ತದೆ; ಹೆಚ್ಚುವರಿ ಪ್ರಾಂಪ್ಟ್ ಪಠ್ಯ ಇದ್ದರೆ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಎಂದೂ ಹೊಂದುವುದಿಲ್ಲ.' }, tag: 'io-rules' },
        ],
      },
      exercises: [
        { prompt: 'Create a Scanner over System.in, read one integer n and print its double.', promptKn: 'System.in ಮೇಲೆ Scanner ಸೃಷ್ಟಿಸಿ, ಒಂದು ಪೂರ್ಣಾಂಕ n ಓದಿ ಅದರ ಎರಡರಷ್ಟನ್ನು ಮುದ್ರಿಸಿ.', hints: ['import java.util.Scanner; goes above the class.', 'Scanner sc = new Scanner(System.in); then int n = sc.nextInt();', 'Print n * 2 with System.out.println.'], hintsKn: ['import java.util.Scanner; ಕ್ಲಾಸ್‌ಗಿಂತ ಮೇಲೆ ಬರುತ್ತದೆ.', 'Scanner sc = new Scanner(System.in); ನಂತರ int n = sc.nextInt();', 'System.out.println ನಿಂದ n * 2 ಮುದ್ರಿಸಿ.'], answer: 'Scanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nSystem.out.println(n * 2);\nsc.close();', explain: 'nextInt() reads the whole number and n * 2 is computed as int; sc.close() releases System.in afterwards.', explainKn: 'nextInt() ಪೂರ್ಣಾಂಕ ಓದುತ್ತದೆ ಮತ್ತು n * 2 int ಆಗಿಯೇ ಲೆಕ್ಕವಾಗುತ್ತದೆ; ನಂತರ sc.close() System.in ಬಿಡುಗಡೆ ಮಾಡುತ್ತದೆ.' },
        { prompt: 'Read a decimal radius from input and print it with exactly two digits after the point, labelled Radius:.', promptKn: 'ಇನ್‌ಪುಟ್‌ನಿಂದ ದಶಮಾಂಶ ತ್ರಿಜ್ಯ (radius) ಓದಿ ಅದನ್ನು ದಶಮಾಂಶದ ನಂತರ ನಿಖರ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ Radius: ಲೇಬಲ್ ಜೊತೆ ಮುದ್ರಿಸಿ.', hints: ['nextDouble() reads a decimal.', 'System.out.printf("Radius: %.2f\\n", radius);'], hintsKn: ['nextDouble() ದಶಮಾಂಶ ಓದುತ್ತದೆ.', 'System.out.printf("Radius: %.2f\\n", radius);'], answer: 'Scanner sc = new Scanner(System.in);\ndouble radius = sc.nextDouble();\nSystem.out.printf("Radius: %.2f\\n", radius);\nsc.close();', explain: '%.2f fixes the number of decimals, which plain println("Radius: " + radius) cannot do (it would print 2.5 instead of 2.50).', explainKn: '%.2f ದಶಮಾಂಶಗಳ ಸಂಖ್ಯೆ ನಿಗದಿಪಡಿಸುತ್ತದೆ; ಸಾಮಾನ್ಯ println("Radius: " + radius) ಅದನ್ನು ಮಾಡಲಾರದು (2.50 ಬದಲು 2.5 ಮುದ್ರಿಸುತ್ತಿತ್ತು).' },
      ],
      problems: [
        {
          slug: 'java-m1-circle-metrics', kind: 'GUIDED', title: 'Circle area and circumference', titleKn: 'ವೃತ್ತದ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಪರಿಧಿ', difficulty: 'EASY',
          statement: 'Read the radius of a circle as a decimal. Print its area and its circumference, each with exactly two digits after the point:\n\nArea: <area>\nCircumference: <circumference>\n\nUse Math.PI for pi: area = π * r * r, circumference = 2 * π * r.',
          statementKn: 'ವೃತ್ತದ ತ್ರಿಜ್ಯವನ್ನು ದಶಮಾಂಶವಾಗಿ ಓದಿ. ಅದರ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಪರಿಧಿಯನ್ನು ದಶಮಾಂಶದ ನಂತರ ನಿಖರ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ ಮುದ್ರಿಸಿ:\n\nArea: <area>\nCircumference: <circumference>\n\npi ಗೆ Math.PI ಬಳಸಿ: area = π * r * r, circumference = 2 * π * r.',
          inputFormat: 'One line: one decimal radius.',
          outputFormat: 'Two lines, each a label followed by a number with two decimals.',
          constraints: '0 < r <= 1000',
          examples: [{ input: '3', output: 'Area: 28.27\nCircumference: 18.85', explanation: 'Math.PI * 3 * 3 = 28.2743..., and 2 * Math.PI * 3 = 18.8495...' }],
          tests: [
            { input: '1', output: 'Area: 3.14\nCircumference: 6.28' },
            { input: '2.5', output: 'Area: 19.63\nCircumference: 15.71' },
          ],
          hints: ['nextDouble() reads the radius; do not cast it to int.', 'Math.PI is a constant double already defined in java.lang, no import needed.', 'Print with System.out.printf("Area: %.2f\\n", area); and a second printf for the circumference.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double radius = sc.nextDouble();
        // compute area and circumference and print them with two decimals
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double radius = sc.nextDouble();
        double area = Math.PI * radius * radius;
        double circumference = 2 * Math.PI * radius;
        System.out.printf("Area: %.2f\\n", area);
        System.out.printf("Circumference: %.2f\\n", circumference);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-age-and-full-name', kind: 'LOGIC', title: 'Age then full name', titleKn: 'ವಯಸ್ಸು ನಂತರ ಪೂರ್ಣ ಹೆಸರು', difficulty: 'EASY',
          statement: 'Line 1 of the input holds an age (integer). Line 2 holds a full name that may contain spaces. Print:\n\nName: <full name>\nAge: <age>',
          statementKn: 'ಇನ್‌ಪುಟ್‌ನ ಮೊದಲ ಸಾಲಿನಲ್ಲಿ ವಯಸ್ಸು (ಪೂರ್ಣಾಂಕ). ಎರಡನೇ ಸಾಲಿನಲ್ಲಿ ಸ್ಪೇಸ್ ಇರಬಹುದಾದ ಪೂರ್ಣ ಹೆಸರು. ಮುದ್ರಿಸಿ:\n\nName: <full name>\nAge: <age>',
          inputFormat: 'Line 1: one integer age. Line 2: a full name containing letters and spaces.',
          outputFormat: 'Two lines: the name first, then the age.',
          constraints: '1 <= age <= 120, 1 <= name length <= 50',
          examples: [{ input: '19\nAsha Rao', output: 'Name: Asha Rao\nAge: 19', explanation: 'nextInt() reads 19, one nextLine() throws away the rest of that line, and the second nextLine() reads the whole name.' }],
          tests: [
            { input: '25\nRavi Kumar', output: 'Name: Ravi Kumar\nAge: 25' },
            { input: '31\nS. Meera Devi', output: 'Name: S. Meera Devi\nAge: 31' },
          ],
          hints: ['Read the age with nextInt().', 'Call sc.nextLine() once with no variable to consume the leftover newline.', 'Then String name = sc.nextLine(); keeps the spaces inside the name.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        // read the full name line and print both lines
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        sc.nextLine();
        String name = sc.nextLine();
        System.out.println("Name: " + name);
        System.out.println("Age: " + age);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-simple-interest', kind: 'LOGIC', title: 'Simple interest', titleKn: 'ಸರಳ ಬಡ್ಡಿ', difficulty: 'MEDIUM',
          statement: 'Read a principal amount (decimal), an annual rate in percent (decimal) and a time in years (integer). Print:\n\nInterest: <interest>\nAmount: <principal + interest>\n\nBoth with exactly two digits after the point. Interest = principal * rate * time / 100.',
          statementKn: 'ಅಸಲು (ದಶಮಾಂಶ), ವಾರ್ಷಿಕ ಬಡ್ಡಿ ದರ ಪ್ರತಿಶತದಲ್ಲಿ (ದಶಮಾಂಶ) ಮತ್ತು ಕಾಲ ವರ್ಷಗಳಲ್ಲಿ (ಪೂರ್ಣಾಂಕ) ಓದಿ. ಮುದ್ರಿಸಿ:\n\nInterest: <interest>\nAmount: <principal + interest>\n\nಎರಡೂ ದಶಮಾಂಶದ ನಂತರ ನಿಖರ ಎರಡು ಅಂಕಿಗಳೊಂದಿಗೆ. Interest = principal * rate * time / 100.',
          inputFormat: 'One line: two decimals principal and rate, then one integer time, separated by spaces.',
          outputFormat: 'Two lines, each a label followed by a number with two decimals.',
          constraints: '1 <= principal <= 1000000, 0 <= rate <= 50, 1 <= time <= 50',
          examples: [{ input: '10000 8.5 2', output: 'Interest: 1700.00\nAmount: 11700.00', explanation: '10000 * 8.5 * 2 / 100 = 1700.0, and the amount is 10000 + 1700 = 11700.0.' }],
          tests: [
            { input: '5000 5 1', output: 'Interest: 250.00\nAmount: 5250.00' },
            { input: '2500 7.5 3', output: 'Interest: 562.50\nAmount: 3062.50' },
          ],
          hints: ['Read principal and rate with nextDouble() and time with nextInt().', 'Because principal is a double, the whole formula is computed in double — no cast needed.', 'The amount is principal + interest; print both with %.2f.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double principal = sc.nextDouble();
        double rate = sc.nextDouble();
        int time = sc.nextInt();
        // compute interest and amount, then print them with two decimals
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double principal = sc.nextDouble();
        double rate = sc.nextDouble();
        int time = sc.nextInt();
        double interest = principal * rate * time / 100;
        double amount = principal + interest;
        System.out.printf("Interest: %.2f\\n", interest);
        System.out.printf("Amount: %.2f\\n", amount);
        sc.close();
    }
}`,
        },
        {
          slug: 'java-m1-marks-report', kind: 'LOGIC', title: 'Marks report card', titleKn: 'ಅಂಕಗಳ ವರದಿ ಕಾರ್ಡ್', difficulty: 'MEDIUM',
          statement: 'Read a student\'s full name (may contain spaces), a roll number, and then three marks on the same line. Print:\n\nName: <name>\nRoll: <roll>\nTotal: <sum of the three marks>\nAverage: <average with two decimals>',
          statementKn: 'ವಿದ್ಯಾರ್ಥಿಯ ಪೂರ್ಣ ಹೆಸರು (ಸ್ಪೇಸ್ ಇರಬಹುದು), ರೋಲ್ ನಂಬರ್ ಮತ್ತು ನಂತರ ಅದೇ ಸಾಲಿನಲ್ಲಿ ಮೂರು ಅಂಕಗಳನ್ನು ಓದಿ. ಮುದ್ರಿಸಿ:\n\nName: <name>\nRoll: <roll>\nTotal: <ಮೂರು ಅಂಕಗಳ ಮೊತ್ತ>\nAverage: <ಎರಡು ದಶಮಾಂಶದ ಸರಾಸರಿ>',
          inputFormat: 'Line 1: full name. Line 2: roll number (integer). Line 3: three integers, the marks, separated by spaces.',
          outputFormat: 'Four lines: name, roll, total as an integer, average with two decimals.',
          constraints: '0 <= each mark <= 100, 1 <= roll <= 999999',
          examples: [{ input: 'Asha Rao\n101\n88 92 79', output: 'Name: Asha Rao\nRoll: 101\nTotal: 259\nAverage: 86.33', explanation: '259 / 3.0 = 86.333..., printed as 86.33.' }],
          tests: [
            { input: 'Ravi Kumar\n7\n70 80 90', output: 'Name: Ravi Kumar\nRoll: 7\nTotal: 240\nAverage: 80.00' },
            { input: 'Meera\n12\n45 60 75', output: 'Name: Meera\nRoll: 12\nTotal: 180\nAverage: 60.00' },
          ],
          hints: ['Read the name first with nextLine() — the buffer is at the start of line 1, so no extra nextLine() is needed.', 'Then nextInt() three times for the roll and the marks; token reads skip spaces and newlines for you.', 'Average needs a cast: (double) total / 3, then print it with %.2f.'],
          starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int roll = sc.nextInt();
        int m1 = sc.nextInt();
        int m2 = sc.nextInt();
        int m3 = sc.nextInt();
        // compute total and average and print the four lines
    }
}`,
          solution: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int roll = sc.nextInt();
        int m1 = sc.nextInt();
        int m2 = sc.nextInt();
        int m3 = sc.nextInt();
        int total = m1 + m2 + m3;
        double average = (double) total / 3;
        System.out.println("Name: " + name);
        System.out.println("Roll: " + roll);
        System.out.println("Total: " + total);
        System.out.printf("Average: %.2f\\n", average);
        sc.close();
    }
}`,
        },
      ],
    },
    // ------------------------------------------------------------ planned (module 1)
    { status: 'COMING_SOON', slug: 'conditions', module: 1, title: 'Conditions: if / else if / else', titleKn: 'ಕಂಡೀಷನ್: if / else if / else', summary: 'Make decisions with comparison and boolean logic, chain if / else if / else, nest conditions, and use switch with the arrow syntax.', summaryKn: 'ಹೋಲಿಕೆ ಮತ್ತು ಬೂಲಿಯನ್ ತರ್ಕದಿಂದ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಿ, if / else if / else ಸರಪಳಿ ಬರೆಯಿರಿ, ಕಂಡೀಷನ್ ಒಳಗೆ ಕಂಡೀಷನ್ ಇಡಿ ಮತ್ತು switch ಅನ್ನು arrow ವಾಕ್ಯರಚನೆಯಲ್ಲಿ ಬಳಸಿ.' },
    { status: 'COMING_SOON', slug: 'loops', module: 1, title: 'Loops: for, while & do-while', titleKn: 'ಲೂಪ್: for, while ಮತ್ತು do-while', summary: 'Repeat work with for, while and do-while, steer iteration with break and continue, and trace loop variables in a table by hand.', summaryKn: 'for, while ಮತ್ತು do-while ನಿಂದ ಕೆಲಸ ಪುನರಾವರ್ತಿಸಿ, break ಮತ್ತು continue ನಿಂದ ಹರಿವು ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ಲೂಪ್ ವೇರಿಯೇಬಲ್‌ಗಳನ್ನು ಕಾಗದದ ಮೇಲೆ ಟೇಬಲ್‌ನಲ್ಲಿ ಟ್ರೇಸ್ ಮಾಡಿ.' },
    // ------------------------------------------------------------ planned (module 2)
    { status: 'COMING_SOON', slug: 'methods', module: 2, title: 'Methods & Parameters', titleKn: 'ಮೆಥಡ್ ಮತ್ತು ಪ್ಯಾರಾಮೀಟರ್', summary: 'Declare and call methods, return values, understand pass-by-value for primitives and references, and keep one job per method.', summaryKn: 'ಮೆಥಡ್ ಘೋಷಿಸಿ ಮತ್ತು ಕರೆಯಿರಿ, ಮೌಲ್ಯ ಮರಳಿಸಿ, ಪ್ರಿಮಿಟಿವ್ ಮತ್ತು ರೆಫರೆನ್ಸ್‌ಗೆ pass-by-value ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂದು ತಿಳಿಯಿರಿ ಮತ್ತು ಪ್ರತಿ ಮೆಥಡ್‌ಗೆ ಒಂದೇ ಕೆಲಸ ಕೊಡಿ.' },
    { status: 'COMING_SOON', slug: 'method-overloading', module: 2, title: 'Method Overloading', titleKn: 'ಮೆಥಡ್ ಓವರ್‌ಲೋಡಿಂಗ್', summary: 'One method name, many parameter lists: how javac chooses the matching signature at compile time and where ambiguity errors come from.', summaryKn: 'ಒಂದೇ ಮೆಥಡ್ ಹೆಸರು, ಹಲವು ಪ್ಯಾರಾಮೀಟರ್ ಪಟ್ಟಿ: javac ಕಂಪೈಲ್ ಸಮಯದಲ್ಲಿ ಹೊಂದುವ ಸಿಗ್ನೇಚರ್ ಹೇಗೆ ಆರಿಸುತ್ತದೆ ಮತ್ತು ಅಸ್ಪಷ್ಟತೆಯ ದೋಷ ಎಲ್ಲಿಂದ ಬರುತ್ತದೆ.' },
    { status: 'COMING_SOON', slug: 'recursion', module: 2, title: 'Recursion & the Call Stack', titleKn: 'ರಿಕರ್ಶನ್ ಮತ್ತು ಕಾಲ್ ಸ್ಟ್ಯಾಕ್', summary: 'Write a base case plus a smaller subproblem, trace frames on the call stack, and recognise StackOverflowError before it bites.', summaryKn: 'ಬೇಸ್ ಕೇಸ್ ಮತ್ತು ಚಿಕ್ಕ ಉಪ-ಸಮಸ್ಯೆ ಬರೆಯಿರಿ, ಕಾಲ್ ಸ್ಟ್ಯಾಕ್‌ನ ಫ್ರೇಮ್‌ಗಳನ್ನು ಟ್ರೇಸ್ ಮಾಡಿ ಮತ್ತು StackOverflowError ಬರುವ ಮೊದಲೇ ಗುರುತಿಸಿ.' },
    // ------------------------------------------------------------ planned (module 3)
    { status: 'COMING_SOON', slug: 'arrays', module: 3, title: 'Arrays: One Dimension', titleKn: 'ಅರೇ: ಒಂದು ಆಯಾಮ', summary: 'Declare, allocate and traverse arrays, read the length field, use enhanced for, and sort or search with java.util.Arrays.', summaryKn: 'ಅರೇ ಘೋಷಿಸಿ, ಮೆಮೊರಿ ಕೊಡಿಸಿ ಮತ್ತು ಸುತ್ತಿ ನೋಡಿ, length ಫೀಲ್ಡ್ ಓದಿ, enhanced for ಬಳಸಿ ಮತ್ತು java.util.Arrays ನಿಂದ ಸಾರ್ಟ್/ಸರ್ಚ್ ಮಾಡಿ.' },
    { status: 'COMING_SOON', slug: 'strings', module: 3, title: 'String & Text Processing', titleKn: 'String ಮತ್ತು ಪಠ್ಯ ಪ್ರಕ್ರಿಯೆ', summary: 'String immutability, charAt, substring, split, equals, compareTo and the classic text problems built on them.', summaryKn: 'String ಬದಲಾಗದ ಗುಣ, charAt, substring, split, equals, compareTo ಮತ್ತು ಅವುಗಳ ಮೇಲೆ ಕಟ್ಟುವ ಸಾಂಪ್ರದಾಯಿಕ ಪಠ್ಯ ಸಮಸ್ಯೆಗಳು.' },
    { status: 'COMING_SOON', slug: 'stringbuilder', module: 3, title: 'StringBuilder & Mutable Text', titleKn: 'StringBuilder ಮತ್ತು ಬದಲಾಗುವ ಪಠ್ಯ', summary: 'Build long text in O(n) with StringBuilder: append, insert, reverse, delete — and why += inside a loop is quadratic.', summaryKn: 'StringBuilder ನಿಂದ ದೀರ್ಘ ಪಠ್ಯವನ್ನು O(n) ನಲ್ಲಿ ಕಟ್ಟಿ: append, insert, reverse, delete — ಮತ್ತು ಲೂಪ್ ಒಳಗೆ += ಯಾಕೆ ಚತುರ್ಭುಜ ಸಮಯ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ.' },
    { status: 'COMING_SOON', slug: '2d-arrays', module: 3, title: '2D Arrays & Matrices', titleKn: '2D ಅರೇ ಮತ್ತು ಮ್ಯಾಟ್ರಿಕ್ಸ್', summary: 'Row and column traversal, transpose, spiral order, matrix addition and grids as graphs.', summaryKn: 'ಸಾಲು ಮತ್ತು ಕಾಲಮ್ ಸುತ್ತುವಿಕೆ, ಟ್ರಾನ್ಸ್‌ಪೋಸ್, ಸ್ಪೈರಲ್ ಕ್ರಮ, ಮ್ಯಾಟ್ರಿಕ್ಸ್ ಸಂಕಲನ ಮತ್ತು ಗ್ರಿಡ್‌ಗಳನ್ನು ಗ್ರಾಫ್ ಆಗಿ ನೋಡುವುದು.' },
    // ------------------------------------------------------------ planned (module 4)
    { status: 'COMING_SOON', slug: 'classes-and-objects', module: 4, title: 'Classes & Objects', titleKn: 'ಕ್ಲಾಸ್ ಮತ್ತು ಆಬ್ಜೆಕ್ಟ್', summary: 'Fields, methods, new, references vs objects, the this keyword and modelling a real-world entity as a class.', summaryKn: 'ಫೀಲ್ಡ್, ಮೆಥಡ್, new, ರೆಫರೆನ್ಸ್ ಮತ್ತು ಆಬ್ಜೆಕ್ಟ್ ವ್ಯತ್ಯಾಸ, this ಕೀವರ್ಡ್ ಮತ್ತು ನಿಜ ಜಗತ್ತಿನ ವಸ್ತುವನ್ನು ಕ್ಲಾಸ್ ಆಗಿ ರೂಪಿಸುವುದು.' },
    { status: 'COMING_SOON', slug: 'constructors', module: 4, title: 'Constructors & Initialization', titleKn: 'ಕನ್ಸ್‌ಟ್ರಕ್ಟರ್ ಮತ್ತು ಇನಿಶಿಯಲೈಜೇಶನ್', summary: 'Default and parameterised constructors, this(...) chaining, constructor overloading and the order fields are initialised in.', summaryKn: 'ಡೀಫಾಲ್ಟ್ ಮತ್ತು ಪ್ಯಾರಾಮೀಟರ್ ಕನ್ಸ್‌ಟ್ರಕ್ಟರ್, this(...) ಸರಪಳಿ, ಕನ್ಸ್‌ಟ್ರಕ್ಟರ್ ಓವರ್‌ಲೋಡಿಂಗ್ ಮತ್ತು ಫೀಲ್ಡ್‌ಗಳು ಯಾವ ಕ್ರಮದಲ್ಲಿ ಇನಿಶಿಯಲೈಜ್ ಆಗುತ್ತವೆ.' },
    { status: 'COMING_SOON', slug: 'encapsulation', module: 4, title: 'Encapsulation & Access Modifiers', titleKn: 'ಎನ್‌ಕ್ಯಾಪ್ಸುಲೇಶನ್ ಮತ್ತು ಆಕ್ಸೆಸ್ ಮಾಡಿಫೈಯರ್', summary: 'private fields with validated getters and setters, the four access levels, packages and why data hiding keeps objects consistent.', summaryKn: 'private ಫೀಲ್ಡ್ ಜೊತೆ ಪರಿಶೀಲನೆಯ getter/setter, ನಾಲ್ಕು ಆಕ್ಸೆಸ್ ಹಂತಗಳು, ಪ್ಯಾಕೇಜ್ ಮತ್ತು ಡೇಟಾ ಮರೆಮಾಡುವಿಕೆ ಆಬ್ಜೆಕ್ಟ್ ಅನ್ನು ಸ್ಥಿರವಾಗಿ ಇಡುವುದು ಹೇಗೆ.' },
    { status: 'COMING_SOON', slug: 'static-members', module: 4, title: 'Static Members & Constants', titleKn: 'static ಸದಸ್ಯ ಮತ್ತು ಸ್ಥಿರಾಂಕ', summary: 'Static fields, static methods, static blocks, final constants and deciding when state belongs to the class instead of an object.', summaryKn: 'static ಫೀಲ್ಡ್, static ಮೆಥಡ್, static ಬ್ಲಾಕ್, final ಸ್ಥಿರಾಂಕ ಮತ್ತು ಯಾವ ಸ್ಥಿತಿ ಆಬ್ಜೆಕ್ಟ್‌ಗಿಂತ ಕ್ಲಾಸ್‌ಗೇ ಸೇರಬೇಕು ಎಂಬ ನಿರ್ಧಾರ.' },
    // ------------------------------------------------------------ planned (module 5)
    { status: 'COMING_SOON', slug: 'inheritance', module: 5, title: 'Inheritance & super', titleKn: 'ಇನ್‌ಹೆರಿಟೆನ್ಸ್ ಮತ್ತು super', summary: 'extends, constructor chaining with super(...), protected access, method overriding and the is-a relationship.', summaryKn: 'extends, super(...) ಮೂಲಕ ಕನ್ಸ್‌ಟ್ರಕ್ಟರ್ ಸರಪಳಿ, protected ಆಕ್ಸೆಸ್, ಮೆಥಡ್ ಓವರೈಡಿಂಗ್ ಮತ್ತು is-a ಸಂಬಂಧ.' },
    { status: 'COMING_SOON', slug: 'polymorphism', module: 5, title: 'Polymorphism & Dynamic Dispatch', titleKn: 'ಪಾಲಿಮಾರ್ಫಿಸಂ ಮತ್ತು ಡೈನಾಮಿಕ್ ಡಿಸ್ಪ್ಯಾಚ್', summary: 'A parent reference can point at a child object: overriding resolved at runtime, upcasting, downcasting with instanceof and pattern matching.', summaryKn: 'ಪೇರೆಂಟ್ ರೆಫರೆನ್ಸ್ ಚೈಲ್ಡ್ ಆಬ್ಜೆಕ್ಟ್ ತೋರಿಸಬಹುದು: ಓವರೈಡಿಂಗ್ ರನ್ ಟೈಮ್‌ನಲ್ಲಿ ನಿರ್ಧಾರ, ಅಪ್‌ಕಾಸ್ಟಿಂಗ್, instanceof ಜೊತೆ ಡೌನ್‌ಕಾಸ್ಟಿಂಗ್ ಮತ್ತು ಪ್ಯಾಟರ್ನ್ ಮ್ಯಾಚಿಂಗ್.' },
    { status: 'COMING_SOON', slug: 'interfaces', module: 5, title: 'Interfaces & Contracts', titleKn: 'ಇಂಟರ್‌ಫೇಸ್ ಮತ್ತು ಒಪ್ಪಂದ', summary: 'interface and implements, default and static interface methods, several interfaces on one class, and programming to an interface.', summaryKn: 'interface ಮತ್ತು implements, default ಹಾಗೂ static ಇಂಟರ್‌ಫೇಸ್ ಮೆಥಡ್, ಒಂದು ಕ್ಲಾಸ್‌ಗೆ ಹಲವು ಇಂಟರ್‌ಫೇಸ್ ಮತ್ತು ಇಂಟರ್‌ಫೇಸ್‌ಗೆ ಕೋಡ್ ಬರೆಯುವುದು.' },
    { status: 'COMING_SOON', slug: 'abstract-classes', module: 5, title: 'Abstract Classes', titleKn: 'ಅಬ್ಸ್‌ಟ್ರ್ಯಾಕ್ಟ್ ಕ್ಲಾಸ್', summary: 'Abstract methods and classes, partial implementations, and how to choose between an abstract class and an interface.', summaryKn: 'ಅಬ್ಸ್‌ಟ್ರ್ಯಾಕ್ಟ್ ಮೆಥಡ್ ಮತ್ತು ಕ್ಲಾಸ್, ಭಾಗಶಃ ಇಂಪ್ಲಿಮೆಂಟೇಶನ್ ಮತ್ತು ಅಬ್ಸ್‌ಟ್ರ್ಯಾಕ್ಟ್ ಕ್ಲಾಸ್ ಹಾಗೂ ಇಂಟರ್‌ಫೇಸ್ ನಡುವೆ ಆಯ್ಕೆ ಹೇಗೆ ಮಾಡುವುದು.' },
    // ------------------------------------------------------------ planned (module 6)
    { status: 'COMING_SOON', slug: 'exception-handling', module: 6, title: 'Exceptions: try, catch, finally', titleKn: 'ಎಕ್ಸೆಪ್ಶನ್: try, catch, finally', summary: 'Checked vs unchecked exceptions, throw and throws, custom exceptions, try-with-resources, and never swallowing an error silently.', summaryKn: 'ಚೆಕ್ ಆದ ಮತ್ತು ಆಗದ ಎಕ್ಸೆಪ್ಶನ್, throw ಮತ್ತು throws, ಕಸ್ಟಮ್ ಎಕ್ಸೆಪ್ಶನ್, try-with-resources ಮತ್ತು ದೋಷವನ್ನು ಸದ್ದಿಲ್ಲದೆ ನುಂಗದಿರುವುದು.' },
    { status: 'COMING_SOON', slug: 'collections-list', module: 6, title: 'Collections: List & ArrayList', titleKn: 'ಕಲೆಕ್ಷನ್: List ಮತ್ತು ArrayList', summary: 'The List interface, ArrayList vs LinkedList, add/remove/contains/iteration and the cost of each operation.', summaryKn: 'List ಇಂಟರ್‌ಫೇಸ್, ArrayList ಮತ್ತು LinkedList ವ್ಯತ್ಯಾಸ, add/remove/contains/ಸುತ್ತುವಿಕೆ ಮತ್ತು ಪ್ರತಿ ಕ್ರಿಯೆಯ ವೆಚ್ಚ.' },
    { status: 'COMING_SOON', slug: 'collections-map-set', module: 6, title: 'Set & Map: HashSet, TreeSet, HashMap', titleKn: 'Set ಮತ್ತು Map: HashSet, TreeSet, HashMap', summary: 'Remove duplicates with a Set, store key-value pairs in a Map, count frequencies, iterate entries and pick a sorted variant when order matters.', summaryKn: 'Set ನಿಂದ ನಕಲು ತೆಗೆಯಿರಿ, Map ನಲ್ಲಿ key-value ಇಡಿ, ಆವೃತ್ತಿ ಎಣಿಸಿ, entry ಗಳನ್ನು ಸುತ್ತಿ ಮತ್ತು ಕ್ರಮ ಬೇಕಾದಾಗ sorted ಆವೃತ್ತಿ ಆರಿಸಿ.' },
    { status: 'COMING_SOON', slug: 'generics', module: 6, title: 'Generics & Type Safety', titleKn: 'ಜೆನೆರಿಕ್ಸ್ ಮತ್ತು ಟೈಪ್ ಸುರಕ್ಷತೆ', summary: 'Generic classes and methods, bounded type parameters, wildcards and how generics remove casts and ClassCastException.', summaryKn: 'ಜೆನೆರಿಕ್ ಕ್ಲಾಸ್ ಮತ್ತು ಮೆಥಡ್, ಬೌಂಡೆಡ್ ಟೈಪ್ ಪ್ಯಾರಾಮೀಟರ್, ವೈಲ್ಡ್‌ಕಾರ್ಡ್ ಮತ್ತು ಜೆನೆರಿಕ್ಸ್ ಕಾಸ್ಟ್ ಹಾಗೂ ClassCastException ಅನ್ನು ಹೇಗೆ ತೆಗೆದುಹಾಕುತ್ತದೆ.' },
    // ------------------------------------------------------------ planned (module 7)
    { status: 'COMING_SOON', slug: 'streams-api', module: 7, title: 'Stream API & Lambda Expressions', titleKn: 'ಸ್ಟ್ರೀಮ್ API ಮತ್ತು ಲ್ಯಾಂಬ್ಡಾ ಎಕ್ಸ್‌ಪ್ರೆಶನ್', summary: 'Lambda syntax, functional interfaces, filter / map / reduce / collect, and reading a pipeline as a sentence.', summaryKn: 'ಲ್ಯಾಂಬ್ಡಾ ವಾಕ್ಯರಚನೆ, ಫಂಕ್ಷನಲ್ ಇಂಟರ್‌ಫೇಸ್, filter / map / reduce / collect ಮತ್ತು ಪೈಪ್‌ಲೈನ್ ಅನ್ನು ವಾಕ್ಯದಂತೆ ಓದುವುದು.' },
    { status: 'COMING_SOON', slug: 'file-handling', module: 7, title: 'File I/O with java.nio.file', titleKn: 'java.nio.file ನಿಂದ ಫೈಲ್ I/O', summary: 'Path and Files, reading all lines, writing text, buffered readers and writers, try-with-resources and parsing a CSV file.', summaryKn: 'Path ಮತ್ತು Files, ಎಲ್ಲ ಸಾಲುಗಳನ್ನು ಓದುವುದು, ಪಠ್ಯ ಬರೆಯುವುದು, ಬಫರ್ಡ್ ರೀಡರ್/ರೈಟರ್, try-with-resources ಮತ್ತು CSV ಫೈಲ್ ಪಾರ್ಸ್ ಮಾಡುವುದು.' },
    { status: 'COMING_SOON', slug: 'multithreading', module: 7, title: 'Multithreading & Concurrency', titleKn: 'ಮಲ್ಟಿಥ್ರೆಡಿಂಗ್ ಮತ್ತು ಕಾನ್ಕರೆನ್ಸಿ', summary: 'Thread and Runnable, synchronized, race conditions on a shared counter, and running tasks with ExecutorService.', summaryKn: 'Thread ಮತ್ತು Runnable, synchronized, ಹಂಚಿಕೆಯ ಕೌಂಟರ್ ಮೇಲಿನ ರೇಸ್ ಕಂಡೀಷನ್ ಮತ್ತು ExecutorService ನಿಂದ ಕೆಲಸ ಓಡಿಸುವುದು.' },
    { status: 'COMING_SOON', slug: 'jdbc', module: 7, title: 'JDBC & Databases', titleKn: 'JDBC ಮತ್ತು ಡೇಟಾಬೇಸ್', summary: 'DriverManager, Connection, PreparedStatement, ResultSet, transactions and why PreparedStatement stops SQL injection.', summaryKn: 'DriverManager, Connection, PreparedStatement, ResultSet, ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಮತ್ತು PreparedStatement SQL ಇಂಜೆಕ್ಷನ್ ತಡೆಯುವುದು ಹೇಗೆ.' },
    { status: 'COMING_SOON', slug: 'testing-junit', module: 7, title: 'Unit Testing with JUnit 5', titleKn: 'JUnit 5 ನಿಂದ ಯೂನಿಟ್ ಟೆಸ್ಟಿಂಗ್', summary: '@Test methods, assertions, parameterised tests, testing edge cases and reading a failing test report.', summaryKn: '@Test ಮೆಥಡ್, ಆ್ಯಸರ್ಟ್, ಪ್ಯಾರಾಮೀಟರೈಸ್ಡ್ ಟೆಸ್ಟ್, ಎಡ್ಜ್ ಕೇಸ್ ಪರೀಕ್ಷೆ ಮತ್ತು ವಿಫಲವಾದ ಟೆಸ್ಟ್ ವರದಿ ಓದುವುದು.' },
    // ------------------------------------------------------------ planned (module 8)
    { status: 'COMING_SOON', slug: 'complexity', module: 8, title: 'Time & Space Complexity', titleKn: 'ಸಮಯ ಮತ್ತು ಸ್ಥಳ ಸಂಕೀರ್ಣತೆ', summary: 'Read Big-O from Java code: loops, nested loops, recursion trees, and the memory cost of arrays and objects.', summaryKn: 'Java ಕೋಡ್‌ನಿಂದ Big-O ಓದಿ: ಲೂಪ್, ಒಳಗಿನ ಲೂಪ್, ರಿಕರ್ಶನ್ ಮರ ಮತ್ತು ಅರೇ ಹಾಗೂ ಆಬ್ಜೆಕ್ಟ್‌ಗಳ ಮೆಮೊರಿ ವೆಚ್ಚ.' },
    { status: 'COMING_SOON', slug: 'searching-sorting', module: 8, title: 'Searching & Sorting', titleKn: 'ಸರ್ಚಿಂಗ್ ಮತ್ತು ಸಾರ್ಟಿಂಗ್', summary: 'Linear and binary search, bubble / selection / insertion sort, merge sort and quick sort, with Arrays.sort for comparison.', summaryKn: 'ಲೀನಿಯರ್ ಮತ್ತು ಬೈನರಿ ಸರ್ಚ್, ಬಬಲ್ / ಸೆಲೆಕ್ಷನ್ / ಇನ್ಸರ್ಟಿಯನ್ ಸಾರ್ಟ್, ಮರ್ಜ್ ಸಾರ್ಟ್ ಮತ್ತು ಕ್ವಿಕ್ ಸಾರ್ಟ್, ಹೋಲಿಕೆಗೆ Arrays.sort.' },
    { status: 'COMING_SOON', slug: 'linked-lists', module: 8, title: 'Linked Lists', titleKn: 'ಲಿಂಕ್ಡ್ ಲಿಸ್ಟ್', summary: 'Singly and doubly linked lists in Java: node class, traversal, insertion, deletion, reversing and the dummy-head pattern.', summaryKn: 'Java ನಲ್ಲಿ ಸಿಂಗ್ಲಿ ಮತ್ತು ಡಬ್ಲಿ ಲಿಂಕ್ಡ್ ಲಿಸ್ಟ್: ನೋಡ್ ಕ್ಲಾಸ್, ಸುತ್ತುವಿಕೆ, ಸೇರಿಸುವುದು, ಅಳಿಸುವುದು, ಉಲ್ಟಾ ಮಾಡುವುದು ಮತ್ತು dummy-head ಮಾದರಿ.' },
    { status: 'COMING_SOON', slug: 'stacks-queues', module: 8, title: 'Stacks & Queues', titleKn: 'ಸ್ಟ್ಯಾಕ್ ಮತ್ತು ಕ್ಯೂ', summary: 'ArrayDeque as both stack and queue, balanced parentheses, next greater element, and queue work that prepares you for BFS.', summaryKn: 'ArrayDeque ಅನ್ನು ಸ್ಟ್ಯಾಕ್ ಮತ್ತು ಕ್ಯೂ ಎರಡೂ ಆಗಿ ಬಳಸಿ, ಸಮತೋಲಿತ ಆವರಣ, next greater element ಮತ್ತು BFS ಗೆ ಸಿದ್ಧಪಡಿಸುವ ಕ್ಯೂ ಕೆಲಸ.' },
    { status: 'COMING_SOON', slug: 'trees', module: 8, title: 'Trees & Binary Search Trees', titleKn: 'ಟ್ರೀ ಮತ್ತು ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀ', summary: 'Preorder, inorder and postorder traversal, level order, BST insert / search / delete and recursion on node subtrees.', summaryKn: 'ಪ್ರೀಆರ್ಡರ್, ಇನ್‌ಆರ್ಡರ್ ಮತ್ತು ಪೋಸ್ಟ್‌ಆರ್ಡರ್ ಸುತ್ತುವಿಕೆ, ಲೆವೆಲ್ ಆರ್ಡರ್, BST ಇನ್ಸರ್ಟ್ / ಸರ್ಚ್ / ಡಿಲೀಟ್ ಮತ್ತು ನೋಡ್ ಉಪಮರಗಳ ಮೇಲೆ ರಿಕರ್ಶನ್.' },
    { status: 'COMING_SOON', slug: 'graphs', module: 8, title: 'Graphs: BFS & DFS', titleKn: 'ಗ್ರಾಫ್: BFS ಮತ್ತು DFS', summary: 'Adjacency lists, BFS with a queue, DFS with recursion, connected components, cycle detection and topological order.', summaryKn: 'ಅಡ್ಜಸೆನ್ಸಿ ಪಟ್ಟಿ, ಕ್ಯೂ ಜೊತೆ BFS, ರಿಕರ್ಶನ್ ಜೊತೆ DFS, ಕನೆಕ್ಟೆಡ್ ಕಾಂಪೊನೆಂಟ್, ಸೈಕಲ್ ಪತ್ತೆ ಮತ್ತು ಟೊಪೊಲಾಜಿಕಲ್ ಕ್ರಮ.' },
    { status: 'COMING_SOON', slug: 'greedy', module: 8, title: 'Greedy Algorithms', titleKn: 'ಗ್ರೀಡಿ ಅಲ್ಗಾರಿದಮ್', summary: 'Interval scheduling, coin and activity selection style greedy choices, exchange arguments, and cases where greedy must give way to DP.', summaryKn: 'ಇಂಟರ್‌ವಲ್ ಶೆಡ್ಯೂಲಿಂಗ್, ನಾಣ್ಯ ಮತ್ತು ಆಕ್ಟಿವಿಟಿ ಸೆಲೆಕ್ಷನ್ ಶೈಲಿಯ ಗ್ರೀಡಿ ಆಯ್ಕೆ, ವಿನಿಮಯ ತರ್ಕ ಮತ್ತು ಗ್ರೀಡಿ ವಿಫಲವಾಗಿ DP ಬೇಕಾಗುವ ಪ್ರಕರಣಗಳು.' },
    { status: 'COMING_SOON', slug: 'dynamic-programming', module: 8, title: 'Dynamic Programming', titleKn: 'ಡೈನಾಮಿಕ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್', summary: 'Memoisation and tabulation, 0/1 knapsack, longest increasing subsequence, grid paths and rolling-array space optimisation.', summaryKn: 'ಮೆಮೊೈಸೇಶನ್ ಮತ್ತು ಟ್ಯಾಬ್ಯುಲೇಶನ್, 0/1 ನ್ಯಾಪ್‌ಸ್ಯಾಕ್, ಲಾಂಗೆಸ್ಟ್ ಇನ್‌ಕ್ರೀಸಿಂಗ್ ಸಬ್‌ಸೀಕ್ವೆನ್ಸ್, ಗ್ರಿಡ್ ಪಾತ್‌ಗಳು ಮತ್ತು rolling-array ಮೂಲಕ ಸ್ಥಳ ಆಪ್ಟಿಮೈಜೇಶನ್.' },
    { status: 'COMING_SOON', slug: 'capstone-projects', module: 8, title: 'Capstone Projects', titleKn: 'ಕ್ಯಾಪ್‌ಸ್ಟೋನ್ ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು', summary: 'Ship end-to-end Java projects: an OOP console management system, a file-backed data app, and a JDBC service with unit tests.', summaryKn: 'ಪೂರ್ಣ Java ಪ್ರಾಜೆಕ್ಟ್‌ಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: OOP ಕನ್ಸೋಲ್ ಮ್ಯಾನೇಜ್‌ಮೆಂಟ್ ಸಿಸ್ಟಂ, ಫೈಲ್ ಆಧಾರಿತ ಡೇಟಾ ಆ್ಯಪ್ ಮತ್ತು ಯೂನಿಟ್ ಟೆಸ್ಟ್ ಸಹಿತ JDBC ಸೇವೆ.' },
  ],
};
