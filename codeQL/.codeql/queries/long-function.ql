/**
 * @name Long function
 * @description Functions longer than 30 lines are harder to read and maintain.
 * @kind problem
 * @problem.severity warning
 * @tags clean-code
 *       maintainability
 * @id highfive/long-function
 */

import python

from Function f, int lines
where
  lines = f.getLocation().getEndLine() - f.getLocation().getStartLine()
  and lines > 30
  and not f.getLocation().getFile().getRelativePath().matches("%test%")
select f,
  "Function '" + f.getName() + "' is " + lines.toString() + " lines long (max 30)."
