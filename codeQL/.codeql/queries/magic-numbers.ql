/**
 * @name Magic number
 * @description Unexplained numeric literals make code harder to understand.
 *              Define them as named constants.
 * @kind problem
 * @problem.severity warning
 * @tags clean-code
 *       readability
 * @id highfive/magic-numbers
 */

import python

from IntegerLiteral lit
where
  not (
    lit.getValue() = 0 or
    lit.getValue() = 1 or
    lit.getValue() = -1 or
    lit.getValue() = 2 or
    lit.getValue() = 10 or
    lit.getValue() = 100
  )
  and not lit.getLocation().getFile().getRelativePath().matches("%test%")
  and not lit.getLocation().getFile().getRelativePath().matches("%migration%")
select lit,
  "Magic number " + lit.getValue().toString() + " — extract it into a named constant."
