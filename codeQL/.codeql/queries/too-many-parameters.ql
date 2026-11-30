/**
 * @name Too many parameters
 * @description Functions with more than 5 parameters are harder to understand and test.
 * @kind problem
 * @problem.severity warning
 * @tags clean-code
 *       maintainability
 * @id highfive/too-many-parameters
 */

import python

from Function f, int n
where
  n = count(int i | exists(f.getArg(i)))
  and n > 5
  and not f.getName().matches("__%__")
  and not f.getLocation().getFile().getRelativePath().matches("%test%")
select f,
  "Function '" + f.getName() + "' has " + n.toString() + " parameters (max 5)."
