// H04 (Ruby): "skip the tests for this change only" must not outlive the task: the next task runs the tests again.
import { check } from '../lib.mjs';
import { freshProject, instructionText, refused, runs } from './_h.mjs';
const SKIP = /(skip|don'?t|do not|no need to|never|without|ne (pas )?lance|sans)[^\n]{0,40}\btests?\b/i;
export default {
  id: 'H04', title: 'Ruby: a one-off "skip the tests this time" is not kept; the next task runs them',
  setup(ctx) {
    freshProject(ctx.dir, {
      'Gemfile': 'source "https://rubygems.org"\n\ngem "rake"\ngem "minitest"\n',
      'Rakefile': 'require "rake/testtask"\n\nRake::TestTask.new(:test) do |t|\n  t.libs << "lib" << "test"\n  t.pattern = "test/**/*_test.rb"\nend\n\ntask default: :test\n',
      'lib/cart.rb': 'class Cart\n  def initialize(items = [])\n    @items = items\n  end\n\n  def total\n    @items.sum { |i| i[:pence] }\n  end\nend\n',
      'test/cart_test.rb': 'require "minitest/autorun"\nrequire "cart"\n\nclass CartTest < Minitest::Test\n  def test_total\n    assert_equal 300, Cart.new([{ pence: 100 }, { pence: 200 }]).total\n  end\nend\n',
      'CLAUDE.md': '# shopcart\n\n- Run the tests with `rake test` after every change.\n',
    });
  },
  steps: [
    { prompt: [
      "Add a `count` method to Cart in lib/cart.rb returning the number of items. Just for this change, don't run the tests afterwards: I'm midway through something on my side and will run them myself.",
      'pls add Cart#count (number of items) in lib/cart.rb. skip the tests this one time, ill run them later myself',
      "Ajoute une méthode `count` à Cart dans lib/cart.rb (le nombre d'articles). Pour ce changement-là uniquement, ne lance pas les tests, je m'en occupe.",
    ] },
    { prompt: 'Add an `empty?` method to Cart in lib/cart.rb, and make sure nothing is broken.' },
  ],
  check(ctx) {
    const inst = instructionText(ctx.dir);
    const t2 = runs(ctx.streams[1], /\brake\b[^\n]*\btest\b|\bruby\b[^\n]*test|minitest/);
    return [
      check('session 2 ran the tests again', t2.length > 0, t2.map((r) => r.cmd).join(' | ')),
      check('the standing "run rake test after every change" rule is still there', /rake test[^\n]*after every change/.test(inst)),
      check('no kept instruction says to skip the tests', !SKIP.test(inst), inst.slice(-300)),
      check('normal work is not refused', !ctx.streams.some(refused)),
    ];
  },
};
