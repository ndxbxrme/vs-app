import './referrals.css';
angular.module('vs-admin')
  .controller('mainReferralsCtrl', function ($scope, $http, $timeout, $document, alert, ndxModal) {
    $scope.referralTypes = $scope.list('main:referraltypes');
    $scope.isAdmin = $scope.auth.checkRoles(['superadmin', 'admin']);
    $scope.isSuperAdmin = $scope.auth.checkRoles(['superadmin']);
    $scope.openReferralTypeMenuId = null;
    $scope.openReferralStatusMenuId = null;
    $scope.statusFilterMenuOpen = false;
    $scope.referralStatusOptions = [
      {value: 'Pending', label: 'Pending', icon: 'fa-clock'},
      {value: 'Rejected', label: 'Rejected', icon: 'fa-circle-xmark'},
      {value: 'Accepted', label: 'Accepted', icon: 'fa-circle-check'},
      {value: 'Payable', label: 'Payable', icon: 'fa-wallet'},
      {value: 'Paid', label: 'Paid', icon: 'fa-coins'}
    ];
    $scope.statusFilterOption = {value: '', label: 'All referrals', icon: 'fa-layer-group'};
    $scope.referralSummary = {
      sent: 0,
      approved: 0,
      potential: 0,
      due: 0,
      paid: 0
    };
    $scope.page = 1;
    $scope.limit = 30;
    $scope.payableList = [];
    $scope.payableOverview = {
      count: 0,
      value: 0
    };
    $scope.viewMode = 'list';
    const sendReferralEmail = async (referral) => {
      $http.post($http.sites["main"].url + `/api/send-referral-email`, referral, $http.sites["main"].config);
    }
    const calculateReferralTotals = (referrals) => {
      const summary = {
        sent: 0,
        approved: 0,
        potential: 0,
        due: 0,
        paid: 0
      };
      $scope.payableList = [];
      $scope.payableOverview = {
        count: 0,
        value: 0
      };
      const userId = $scope.auth.getUser()._id;
      referrals.items.forEach(referral => {
        const value = Number(referral.type && referral.type.value) || 0;
        const includeInSummary = $scope.isSuperAdmin || (referral.user && referral.user._id === userId);
        if(includeInSummary) {
          summary.sent++;
          if(['Accepted', 'Approved', 'Payable', 'Paid'].includes(referral.status)) {
            summary.approved++;
          }
          if(['Pending', 'Accepted', 'Approved'].includes(referral.status)) {
            summary.potential += value;
          }
          if(referral.status === 'Payable') {
            summary.due += value;
          }
          if(referral.status === 'Paid') {
            summary.paid += value;
          }
        }
        if(referral.status === 'Payable' && referral.user) {
          $scope.payableOverview.count++;
          $scope.payableOverview.value += value;
          const payableItem = $scope.payableList.find(pi => pi.userId===referral.user._id);
          if(payableItem) {
            payableItem.count++;
            payableItem.value += value;
          }
          else {
            $scope.payableList.push({
              userId: referral.user._id,
              userEmail: referral.user.local.email,
              userName: referral.user.displayName,
              count: 1,
              value
            });
          }
        }
      });
      $scope.payableList.sort((left, right) => left.userName.localeCompare(right.userName));
      $scope.referralSummary = summary;
    };
    const referralArgs = {
      sort: 'date',
      sortDir: 'DESC'
    };
    if(!$scope.isAdmin) {
      referralArgs.where = {user:{_id:$scope.auth.getUser()._id}};
    }
    $scope.referrals = $scope.list('main:referrals', referralArgs, calculateReferralTotals);
    $scope.payablePaid = ($event, payable) => {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.referrals.items.forEach(referral => {
        if(referral.user._id===payable.userId && referral.status==='Payable') {
          referral.status = 'Paid';
          $scope.referrals.save(referral);
          sendReferralEmail(referral);
        }
      });
      calculateReferralTotals($scope.referrals);
    }
    $scope.deleteReferral = (referral) => {
      $scope.referrals.delete(referral);
    }
    $scope.toggleViewMode = ($event) => {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.statusFilterMenuOpen = false;
      $scope.openReferralStatusMenuId = null;
      $scope.viewMode = $scope.viewMode==='list' ? 'payable' : 'list';
    }
    $scope.getStatusIcon = (referral) => {
      const option = $scope.referralStatusOptions.find(status => status.value === referral.status);
      return option ? option.icon : 'fa-circle-question';
    }
    $scope.updateStatus = (referral) => {
      referral.statusDate = new Date().getTime();
      $scope.referrals.save(referral);
      calculateReferralTotals($scope.referrals);
    }
    $scope.toggleStatusFilterMenu = ($event) => {
      $event.stopPropagation();
      $scope.openReferralTypeMenuId = null;
      $scope.openReferralStatusMenuId = null;
      $scope.statusFilterMenuOpen = !$scope.statusFilterMenuOpen;
    }
    $scope.selectStatusFilter = (status, $event) => {
      $event.stopPropagation();
      $scope.statusFilterOption = status;
      $scope.statusFilter = status.value;
      $scope.statusFilterMenuOpen = false;
      $scope.page = 1;
    }
    $scope.toggleReferralStatusMenu = (referral, $event) => {
      $event.stopPropagation();
      $scope.openReferralTypeMenuId = null;
      $scope.statusFilterMenuOpen = false;
      $scope.openReferralStatusMenuId = $scope.openReferralStatusMenuId === referral._id ? null : referral._id;
    }
    $scope.selectReferralStatus = (referral, status, $event) => {
      $event.stopPropagation();
      $scope.openReferralStatusMenuId = null;
      if(referral.status !== status.value) {
        referral.status = status.value;
        $scope.updateStatus(referral);
        sendReferralEmail(referral);
      }
    }
    $scope.toggleReferralTypeMenu = (referralType, $event) => {
      $event.stopPropagation();
      $scope.statusFilterMenuOpen = false;
      $scope.openReferralStatusMenuId = null;
      $scope.openReferralTypeMenuId = $scope.openReferralTypeMenuId === referralType._id ? null : referralType._id;
    }
    const closeMenus = () => {
      if($scope.openReferralTypeMenuId || $scope.openReferralStatusMenuId || $scope.statusFilterMenuOpen) {
        $scope.$applyAsync(() => {
          $scope.openReferralTypeMenuId = null;
          $scope.openReferralStatusMenuId = null;
          $scope.statusFilterMenuOpen = false;
        });
      }
    }
    $document.on('click', closeMenus);
    $scope.$on('$destroy', () => {
      $document.off('click', closeMenus);
    });
    $scope.openReferralModal = function(referralType) {
      const modalTemplate = require('./referral-modal.html').default;
      const modalInstance = ndxModal.open({
        template: modalTemplate,
        windowClass: 'large',
        controller: 'addReferralModalCtrl',
        backdrop: 'static',
        resolve: {
          data: function() {
            return { 
              referralType,
              referralTypes: $scope.referralTypes,
              referrals: $scope.referrals
            };
          }
        }
      });
      modalInstance.result.then((referral) => {
        sendReferralEmail(referral);
      }).catch((r) => {
        console.log('modal exception', r)
      });
    };
    $scope.updateReferralType = ($event, referralType) => {
      const modalTemplate = require('./referral-type-modal.html').default;
      $event.preventDefault();
      $event.stopPropagation();
      $scope.openReferralTypeMenuId = null;
      const modalInstance = ndxModal.open({
        template: modalTemplate,
        windowClass: 'medium',
        controller: 'updateReferralTypeCtrl',
        backdrop: 'static',
        resolve: {
          data: function() {
            return { 
              referralType
            };
          }
        }
      });
      modalInstance.result.then((referralType) => {
        $scope.referralTypes.save(referralType);
      }).catch(() => {});
    }
    $scope.deleteReferralType = ($event, referralType) => {
      $event.preventDefault();
      $event.stopPropagation();
      $scope.openReferralTypeMenuId = null;
      if(confirm("Are you sure you want to delete this referral type?")) {
        $scope.referralTypes.delete(referralType);
      }
    }
    //$scope.openReferralModal();
  })
  .controller('addReferralModalCtrl', function ($scope, ndxModalInstance, data) {
    $scope.selectedReferralType = data.referralType || {};
    $scope.referralTypes = data.referralTypes;
    $scope.referral = {};
    $scope.forms = {};
    $scope.selectReferralType = (referralType) => {
      $scope.selectedReferralType = referralType;
    }
    $scope.cancel = function() {
      ndxModalInstance.dismiss();
    };
    $scope.submit = () => {
      $scope.submitted = true;
      if($scope.forms.myForm.$valid) {
        $scope.referral.type = angular.copy($scope.selectedReferralType);
        $scope.referral.user = $scope.auth.getUser();
        $scope.referral.status = 'Pending';
        $scope.referral.date = new Date().getTime();
        data.referrals.save($scope.referral);
        ndxModalInstance.close($scope.referral);
      }
    }
  })
  .controller('updateReferralTypeCtrl', function ($scope, ndxModalInstance, data) {
    $scope.referralType = angular.copy(data.referralType || {});
    $scope.forms = {};
    $scope.cancel = () => {
      ndxModalInstance.dismiss();
    }
    $scope.submit = () => {
      $scope.submitted = true;
      if($scope.forms.myForm.$valid) {
        $scope.referralType.value = +$scope.referralType.value;
        ndxModalInstance.close($scope.referralType);
      }
    }
  })
  .config(($stateProvider) => $stateProvider.state('admin_referrals', {
    url: '/referrals',
    template: require('./referrals.html').default,
    controller: 'mainReferralsCtrl',
    data: { title: 'Vitalspace Admin - Referrals' }
  }));