angular.module('vs-app')
.directive('mainTemplate', function($stateParams, $state) {
  return {
    scope: {},
    template: require('./template.html').default,
    link: (scope) => {
      
      var cb, fetchDefaultProp;
      scope.type = $stateParams.type;
      cb = function(template) {
        if (template) {
          return scope.template.locked = true;
        }
      };
      if ($stateParams.type === 'email') {
        scope.lang = 'pug';
        scope.template = scope.single('main:emailtemplates', $stateParams.id, cb);
      } else {
        scope.lang = 'text';
        scope.template = scope.single('main:smstemplates', $stateParams.id, cb);
      }
      scope.save = function() {
        if (scope.myForm.$valid) {
          scope.template.save();
          scope.myForm.$setPristine();
          return $state.go('main_setup');
        }
      };
      scope.cancel = function() {
        return $state.go('main_setup');
      };
      scope.defaultData = {
        referral: {
            "client": "Hester George TEST",
            "phone": "0739000000",
            "address": "16 Norton Road- TEST",
            "email": "test@vitalspace.co.uk",
            "type": {
                "name": "Vendors",
                "description": "Applicants looking to sell",
                "icon": "fa-house",
                "value": 25,
                "_id": "6b1ec243e8cb92003727a41c"
            },
            "user": {
                "_id": "6612aa58541c03003768a938",
                "displayName": "Hester George",
                "local": {
                    "email": "test@vitalspace.co.uk"
                }
            },
            "status": "Pending",
            "date": 1797524195055,
            "_id": "6b240ae3e8cb92003727a460"
        }
      }
    }
  }
})
.config(($stateProvider) => $stateProvider.state('template', {
  url: '/template/:id/:type',
  template: '<main-template></main-template>',
  data: {title:'Vitalspace App - Template', auth:['admin','superadmin']}
}));