/* Return the configuraiton for the current user.

   IMPORTANT: We do not want to create a UserHomeConfig document by default everytime a user logs in
   and does not have a configuration (Thking about customers with hundreds thousands of users).
   We create one only when they explicitely save a configuration (see HomePageConfiguration_SaveUserConfig)

   The default configuration returned here must be the same as DEFAULT_CONFIG in nuxeo-home-config-behavior.html
*/
function run(input, params) {
  
  var nxql, docs, user, found, configJsonStr;
  
  user = currentUser.actingUser ? currentUser.actingUser : currentUser.name;
  
  // Escape the quotes, in case the user name has one
  nxql = "SELECT * FROM UserHomeConfig WHERE uhc:user = '" + user.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "' ";
  nxql += " AND ecm:isVersion = 0 AND ecm:isTrashed = 0 AND ecm:isProxy = 0";
  
  Auth.LoginAs(null, {});
  try {
    docs = Repository.Query(null, {"query": nxql});
    found = docs.size();
    if(found === 0) {
      configJsonStr = JSON.stringify({
        column1: ['recentlyEdited', 'recentlyViewed'],
        column2: ['tasks', 'favorites']
      });
    } else {
      if(found > 1) {
        Console.warn("HomePageConfiguration_GetUserConfig: Found " + found + " documents. Should be 1.");
      }
      configJsonStr = docs[0]["uhc:configJson"];
    }
  } finally {
    Auth.Logout(null, {});
  }
  
  return org.nuxeo.ecm.core.api.Blobs.createJSONBlob(configJsonStr);

}
