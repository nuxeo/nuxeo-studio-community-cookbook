/* Original source: Nuxeo Studio Community Cookbook
   https://github.com/nuxeo/nuxeo-studio-community-cookbook/tree/master/modules/nuxeo/workflow-status

   Returns, as a JSON string, the ratio of opened tasks that are:
   * On schedule: due after today
   * Due: due today
   * Past due: due before today
   (same groups as the icons of workflow-status-widget). Tasks without a due date are ignored, so the
   3 ratios add up to 1 (or are all 0 when there is no task).

   Limitation: Repository.Query returns at most 1,000 documents (nuxeo.pageprovider.default-max-page-size).
   Above 1,000 tasks in a group, the ratios are approximate.

   You can let input/output as void
*/
function run(input, params) {
  var baseQuery = "SELECT * FROM RoutingTask WHERE ecm:currentLifeCycleState = 'opened' AND nt:dueDate";
  var today = CurrentDate.format("yyyy-MM-dd");
  var tomorrow = CurrentDate.days(1).format("yyyy-MM-dd");

  var tasksOnSchedule = countTasks(baseQuery + " >= DATE '" + tomorrow + "'");
  var tasksDue = countTasks(baseQuery + " >= DATE '" + today + "' AND nt:dueDate < DATE '" + tomorrow + "'");
  var tasksPastDue = countTasks(baseQuery + " < DATE '" + today + "'");
  var total = tasksOnSchedule + tasksDue + tasksPastDue;

  // No opened task with a due date: avoid a division by zero
  if (total === 0) {
    return JSON.stringify({
      "tasksOnSchedule": 0,
      "tasksDue": 0,
      "tasksPastDue": 0
    });
  }

  return JSON.stringify({
    "tasksOnSchedule": tasksOnSchedule / total,
    "tasksDue": tasksDue / total,
    "tasksPastDue": tasksPastDue / total
  });
}

function countTasks(nxql) {
  return Repository.Query(null, {
    'query': nxql
  }).length;
}
