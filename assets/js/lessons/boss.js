/*
 * Boss rounds. Each one mixes questions from the lesson games, plus "Which tool?" questions
 * from the Toolkit table. Load the lesson files a boss uses before this file.
 *
 * Halfway Build: after Lesson 3 (mid-unit review): Lessons 1 to 3.
 * Launch Day: after Lesson 5 (unit review): the whole unit in the order of the test
 * (Venn diagrams, trees, theoretical vs experimental, independent, dependent).
 */
(function () {
  'use strict';
  var U = window.U8;

  var SCENES = {
    'Venn diagram': [
      function () { return 'Of ' + U.pick([30, 40, 50]) + ' testers, some play on a phone, some on a console, and some on both. What is the chance a random tester plays on a phone or a console?'; },
      function () { return 'In a survey, ' + U.randInt(5, 9) + ' testers like both puzzle and racing games. How many like neither?'; }
    ],
    'Counting principle': [
      function () { return 'A player picks one of ' + U.randInt(3, 6) + ' heroes, one of ' + U.randInt(2, 4) + ' weapons and one of ' + U.randInt(3, 5) + ' maps. How many different builds are there?'; },
      function () { return 'A level gets a random time of day, weather and soundtrack. How many different levels can the game make?'; }
    ],
    'Experimental probability': [
      function () { return 'Testers beat the boss ' + U.randInt(12, 30) + ' times in 40 tries. What is the probability of beating it, based on testing?'; },
      function () { return 'The bot opened ' + U.pick([200, 500]) + ' crates and found a Legendary in some of them. What is the chance of a Legendary, from the test?'; }
    ],
    'Expected count': [
      function () { return 'A rare skin drops with a probability of 1/' + U.pick([4, 5, 8]) + '. About how many will drop in ' + U.pick([400, 800, 1000]) + ' games?'; },
      function () { return 'A hidden key appears on a roll of 6. How many keys would you predict in 300 rolls?'; }
    ],
    'Complement (1 − P)': [
      function () { return 'The chance of a Legendary in one crate is ' + U.pick(['1/5', '1/4', '30%']) + '. What is the chance of NOT getting a Legendary?'; },
      function () { return 'A player opens three chests. What is the chance of finding at least one key?'; }
    ],
    'Independent events': [
      function () { return 'The game flips a coin and rolls a die. What is the chance of heads and a 6?'; },
      function () { return 'A random power-up is given each round, and the same one can come again. What is the chance of Shield two rounds in a row?'; }
    ],
    'Dependent events': [
      function () { return 'A player drafts two cards from the deck and keeps them both. What is the chance both are Dragons?'; },
      function () { return 'Nia picks 2 different testers from a group of 8. What is the chance both are speedrunners?'; }
    ]
  };

  function toolQ(tools) {
    var tool = U.pick(tools);
    var scene = U.pick(SCENES[tool])();
    var opts = tools.slice();
    return new U.Q({
      prompt: 'Which tool? Read the question, then pick the tool you’d use. (You don’t need to solve it.)',
      before: '<p class="scene">' + scene + '</p>',
      fields: [{ label: 'Tool', kind: 'choice', options: opts, answer: opts.indexOf(tool),
        mistakes: [{ test: function () { return true; }, msg: 'Look for the key words: ' + U.TOOL_CLUES[tool] + '.' }] }],
      success: U.TOOL_CLUES[tool] + '.',
      hint: '<p>Find the key words in the question, then use the “Which tool?” table:</p><ul>' +
        opts.map(function (t) { return '<li><strong>' + t + ':</strong> ' + U.TOOL_CLUES[t] + '</li>'; }).join('') + '</ul>',
      solution: '<p><strong>' + tool + '</strong>: ' + U.TOOL_CLUES[tool] + '.</p>'
    });
  }

  function from(bank, idxs) { return function (nextName) { return U.BANK[bank](U.pick(idxs), nextName); }; }

  var HALFWAY = [
    from('l1', [0, 1]),
    from('l1', [2, 3, 4, 5, 6]),
    from('l2', [0, 1, 2]),
    from('l2', [3, 4, 5, 6]),
    from('l3', [0, 1, 2]),
    from('l3', [3, 4, 5, 6]),
    function () { return toolQ(['Venn diagram', 'Counting principle', 'Experimental probability', 'Expected count']); }
  ];
  var GRAND = [
    function () { return toolQ(U.TOOLS); },
    from('l1', [1, 2]),
    from('l1', [3, 5, 6]),
    from('l2', [0, 1, 2]),
    from('l2', [3, 4, 5]),
    from('l3', [0, 1]),
    from('l3', [2, 3, 5]),
    from('l4', [0, 1, 2]),
    from('l4', [3, 4, 5, 6]),
    from('l5', [0, 2, 3]),
    from('l5', [1, 4, 5, 6])
  ];

  U.BANK.halfway = function (index, nextName) { return HALFWAY[index](nextName); };
  U.BANK.halfway.questions = HALFWAY.length;
  U.BANK.grand = function (index, nextName) { return GRAND[index](nextName); };
  U.BANK.grand.questions = GRAND.length;
  U.toolQ = toolQ;
})();
