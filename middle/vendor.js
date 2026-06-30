

export const vendor = (req, res, next) => {
  try {

    console.log(req.user);

    if (req.user.role !== "vendor") {
      return res.status(403).send({
        msg: "Vendor access only",
      });
    }

    next();

  } catch (error) {

    console.log(error);

    return res.status(500).send({
      msg: "Server error",
    });
  }
};


