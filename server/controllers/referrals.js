module.exports = (ndx) => {
  const sendReferralEmail = async (templateName, email, referral) => {
    if(ndx.email) {
      const template = await ndx.database.selectOne('emailtemplates', {name:templateName});
      if(template) {
        template.email = email;
        template.to = template.email;
        template.referral = referral;
        ndx.email.send(template);
        return true;
      }
    }
    return false;
  }
  ndx.app.post('/api/send-referral-email', ndx.authenticate(), async (req, res, next) => {
    if(req.body.type  && req.body.type.email && req.body.status) {
        await sendReferralEmail('Referral' + req.body.status, req.body.type.email.trim(), req.body); 
        return res.end('ok');
    }
    res.end('missing data');
  });
}