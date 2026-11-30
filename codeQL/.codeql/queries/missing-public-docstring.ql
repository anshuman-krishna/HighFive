/**
 * @name Missing public docstring
 * @description Public functions should have a docstring explaining their purpose.
 * @kind problem
 * @problem.severity recommendation
 * @tags clean-code
 *       documentation
 * @id highfive/missing-public-docstring
 */

import python

from Function f
where
  not f.getName().matches("\\_%")
  and not exists(f.getDocString())
  and not f.getLocation().getFile().getRelativePath().matches("%test%")
  and exists(f.getLocation().getFile().getRelativePath())
select f,
  "Public function '" + f.getName() + "' is missing a docstring."
